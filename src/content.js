// Stream Ad Skipper - content script
// Detecta anuncios de Prime Video y los SALTA de inmediato (seek sobre
// video.currentTime) o, si no es posible, los acelera y silencia. Restaura el
// estado original del reproductor al terminar.
//
// Niveles: "free" (8x y silencio, sin saltos), "beta" (16x y N saltos al dia,
// se conserva para siempre) y "pro" (saltos ilimitados y estadisticas).

(function () {
  "use strict";

  var DEFAULTS = { enabled: true, seek: true, speed: 16, mute: true, autoClick: true };

  // Contenedores conocidos del reproductor.
  var CONTAINER_SELECTORS = [
    ".dv-player-fullscreen",
    "div[class^='rendererContainer']",
    "#dv-web-player",
    ".webPlayerUIContainer",
    "[data-testid='video-player']",
  ];

  // Temporizador del anuncio (la senal mas fiable de un anuncio en curso).
  var AD_TIMER_SELECTORS = [
    ".dv-player-fullscreen .atvwebplayersdk-ad-timer-remaining-time",
    ".atvwebplayersdk-ad-timer-remaining-time",
    "[class*='ad-timer-remaining-time']",
  ];

  // Indicadores alternativos (anuncios propios / promociones).
  var AD_INDICATORS = [
    "div[class^='atvwebplayersdk-adtimeindicator']",
    "[class*='adtimeindicator']",
    "[class*='adTimeIndicator']",
  ];

  var AD_SKIP_SELECTORS = [
    ".atvwebplayersdk-skipelements-button",
    "[data-testid='skip-ad-button']",
    ".adSkipButton.skippable",
    "[class*='skipelement']",
    "[class*='skipelements'] button",
  ];

  var LIVE_INDICATORS = [
    "[class*='atvwebplayersdk-live']",
    "[data-testid='live-badge']",
    "[class*='liveBadge']",
  ];

  // Contenedor de boton de los anuncios propios de Amazon: no conviene hacer
  // seek durante estos (la referencia mantenida los trata aparte).
  var SELF_AD_SELECTOR = ".fu4rd6c.f1cw2swo";

  var BIG_SEEK = 90; // salto maximo por seek (evita romper el player)
  var AD_END_DEBOUNCE = 600;
  var SKIP_CLICK_COOLDOWN = 800;
  var TICK_MS = 120;

  var settings = Object.assign({}, DEFAULTS);
  var license = { paid: false, email: null, checkedAt: 0 };
  var tier = "free";
  var betaUser = false;
  var skipQuota = { day: "", used: 0 };
  var adActive = false;
  var adStartedAt = 0;
  var saved = null;
  var adClearTimer = null;
  var lastClickAt = 0;
  var lastSkipping = false;
  var started = false;
  var seekCooldownUntil = 0;
  var adCounted = false;
  var skipCharged = false;
  var usedSpeed = false;

  function clamp(n, min, max) {
    n = Number(n);
    if (!isFinite(n)) return DEFAULTS.speed;
    return Math.min(max, Math.max(min, n));
  }

  // Velocidad efectiva segun el nivel: 8x en gratis, 16x en beta y Pro.
  function effectiveSpeed() {
    var configured = clamp(settings.speed, 0.1, 16);
    return Math.min(configured, appSpeedCap(tier));
  }

  // --- Cuota diaria de saltos instantaneos (solo beta) ---
  function syncQuotaDay() {
    var today = appTodayKey();
    if (skipQuota.day !== today) {
      skipQuota = { day: today, used: 0 };
    }
  }

  function skipsLeft() {
    syncQuotaDay();
    var limit = appSkipLimit(tier);
    if (!isFinite(limit)) return Infinity;
    return Math.max(0, limit - (skipQuota.used || 0));
  }

  function consumeSkip() {
    if (tier !== "beta") return; // Pro no necesita contador
    syncQuotaDay();
    skipQuota.used = (skipQuota.used || 0) + 1;
    try {
      chrome.storage.local.set({ skipQuota: skipQuota });
    } catch (e) {
      /* ignore */
    }
  }

  function loadQuota() {
    try {
      chrome.storage.local.get({ skipQuota: null }, function (res) {
        var q = res && res.skipQuota;
        if (q && q.day === appTodayKey() && typeof q.used === "number") {
          skipQuota = { day: q.day, used: q.used };
        } else {
          skipQuota = { day: appTodayKey(), used: 0 };
        }
      });
    } catch (e) {
      skipQuota = { day: appTodayKey(), used: 0 };
    }
  }

  function isVisible(el) {
    if (!el) return false;
    var r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return false;
    var style;
    try {
      style = window.getComputedStyle(el);
    } catch (e) {
      return true;
    }
    if (!style) return true;
    if (style.display === "none") return false;
    if (style.visibility === "hidden" || style.visibility === "collapse") return false;
    var op = parseFloat(style.opacity);
    if (!isNaN(op) && op === 0) return false;
    return true;
  }

  function findVisible(selectors) {
    for (var i = 0; i < selectors.length; i++) {
      var nodes;
      try {
        nodes = document.querySelectorAll(selectors[i]);
      } catch (e) {
        continue;
      }
      for (var j = 0; j < nodes.length; j++) {
        if (isVisible(nodes[j])) return nodes[j];
      }
    }
    return null;
  }

  function getPlayerContainer() {
    for (var i = 0; i < CONTAINER_SELECTORS.length; i++) {
      var el = document.querySelector(CONTAINER_SELECTORS[i]);
      if (el) return el;
    }
    return null;
  }

  function getVideo() {
    var container = getPlayerContainer();
    if (container) {
      var v = container.querySelector("video");
      if (v) return v;
    }
    // Fallback solo en primevideo.com: el unico video grande es el reproductor.
    if (location.hostname.indexOf("primevideo.com") !== -1) {
      var vids = Array.prototype.slice
        .call(document.querySelectorAll("video"))
        .filter(isVisible);
      if (vids.length) {
        vids.sort(function (a, b) {
          var ra = a.getBoundingClientRect();
          var rb = b.getBoundingClientRect();
          return rb.width * rb.height - ra.width * ra.height;
        });
        return vids[0];
      }
    }
    return null;
  }

  function isLive() {
    return !!findVisible(LIVE_INDICATORS);
  }

  function isSelfAd() {
    try {
      return !!document.querySelector(SELF_AD_SELECTOR);
    } catch (e) {
      return false;
    }
  }

  function adTimerElement() {
    for (var i = 0; i < AD_TIMER_SELECTORS.length; i++) {
      var nodes;
      try {
        nodes = document.querySelectorAll(AD_TIMER_SELECTORS[i]);
      } catch (e) {
        continue;
      }
      for (var j = 0; j < nodes.length; j++) {
        var el = nodes[j];
        if (isVisible(el) && (el.textContent || "").trim().length > 0) return el;
      }
    }
    return null;
  }

  function adIndicatorVisible() {
    for (var i = 0; i < AD_INDICATORS.length; i++) {
      var nodes;
      try {
        nodes = document.querySelectorAll(AD_INDICATORS[i]);
      } catch (e) {
        continue;
      }
      for (var j = 0; j < nodes.length; j++) {
        var el = nodes[j];
        if (isVisible(el) && (el.textContent || "").trim().length > 0) return true;
      }
    }
    return false;
  }

  // Convierte "1:30" / "0:45" / "30" a segundos.
  function parseRemainingSeconds(text) {
    if (!text) return null;
    text = String(text).replace(/\s+/g, " ").trim();
    var m = /(\d+):(\d{1,2})/.exec(text);
    if (m) return parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
    m = /(\d+)/.exec(text);
    if (m) return parseInt(m[1], 10);
    return null;
  }

  function buttonText(btn) {
    var t = (btn.textContent || "").trim();
    var aria = btn.getAttribute && btn.getAttribute("aria-label");
    if (aria) t = t + " " + aria;
    return t.toLowerCase();
  }

  function looksLikeAdSkip(btn) {
    if (!btn) return false;
    var t = buttonText(btn);
    var words = [
      "skip ad",
      "skip ads",
      "skip advert",
      "omitir anuncio",
      "omitir anuncios",
      "saltar anuncio",
      "saltar anuncios",
      "ignorar anuncio",
    ];
    for (var i = 0; i < words.length; i++) {
      if (t.indexOf(words[i]) !== -1) return true;
    }
    return false;
  }

  function adSkipButton() {
    return findVisible(AD_SKIP_SELECTORS);
  }

  function isAdPlaying() {
    if (adTimerElement()) return true;
    if (adIndicatorVisible()) return true;
    var btn = adSkipButton();
    if (btn && looksLikeAdSkip(btn)) return true;
    return false;
  }

  function tryClickSkip() {
    var btn = adSkipButton();
    if (!btn) return false;
    if (btn.disabled) return false;
    if (btn.getAttribute && btn.getAttribute("aria-disabled") === "true") return false;
    // No intentar durante la cuenta atras ("Skip in 5" / "omitir en 5").
    var t = buttonText(btn);
    if (/\b(in|en)\s*\d+/.test(t)) return false;
    // Solo clic si es claramente skip de anuncio o hay un anuncio en curso.
    if (!looksLikeAdSkip(btn) && !adTimerElement() && !adIndicatorVisible()) return false;
    if (Date.now() - lastClickAt < SKIP_CLICK_COOLDOWN) return false;
    try {
      btn.click();
      lastClickAt = Date.now();
      return true;
    } catch (e) {
      return false;
    }
  }

  function recordStat(savedSeconds, countAd) {
    if (APP_CONFIG.statsProOnly) {
      if (tier !== "pro") return; // las estadisticas son una funcion Pro
    } else if (tier === "free") {
      return;
    }
    try {
      chrome.storage.local.get({ stats: { ads: 0, savedSeconds: 0 } }, function (res) {
        var s = res && res.stats ? res.stats : { ads: 0, savedSeconds: 0 };
        if (countAd) s.ads = (s.ads || 0) + 1;
        if (savedSeconds > 0) s.savedSeconds = (s.savedSeconds || 0) + savedSeconds;
        chrome.storage.local.set({ stats: s });
      });
    } catch (e) {
      /* ignore */
    }
  }

  function notifyState() {
    var skipping = adActive;
    if (skipping === lastSkipping) return;
    lastSkipping = skipping;
    try {
      chrome.runtime.sendMessage({ type: "adState", skipping: skipping });
    } catch (e) {
      /* sin contexto de extension */
    }
  }

  function startAd(video) {
    adActive = true;
    adStartedAt = Date.now();
    adCounted = false;
    skipCharged = false;
    usedSpeed = false;
    saved = {
      rate: clamp(video.playbackRate, 0.1, 16),
      muted: !!video.muted,
    };
    notifyState();
  }

  // Intenta saltar el anuncio de golpe con un seek. Devuelve true si salto.
  function maybeSeekSkip(video, timerEl) {
    if (tier === "free") return false;
    if (tier === "beta" && skipsLeft() <= 0) return false; // cuota agotada: 16x
    if (Date.now() < seekCooldownUntil) return false;
    if (isSelfAd()) return false;
    var secs = parseRemainingSeconds(timerEl.textContent);
    if (secs == null || secs <= 1) return false;
    if (video.paused || video.currentTime <= 0) return false;
    var skipTime = secs > BIG_SEEK ? BIG_SEEK : secs - 1;
    if (skipTime < 1) return false;
    try {
      video.currentTime += skipTime;
    } catch (e) {
      return false;
    }
    seekCooldownUntil = Date.now() + (secs > BIG_SEEK ? 3000 : 1000);
    if (!skipCharged) {
      consumeSkip(); // un salto por anuncio, aunque hagan falta varios seeks
      skipCharged = true;
    }
    recordStat(skipTime, !adCounted);
    adCounted = true;
    return true;
  }

  function applySpeedMute(video) {
    usedSpeed = true;
    var target = effectiveSpeed();
    try {
      if (Math.abs(video.playbackRate - target) > 0.001) video.playbackRate = target;
    } catch (e) {
      /* velocidad fuera de rango */
    }
    if (settings.mute && !video.muted) {
      try {
        video.muted = true;
      } catch (e) {
        /* ignore */
      }
    }
  }

  function endAd(video) {
    var elapsed = adStartedAt ? (Date.now() - adStartedAt) / 1000 : 0;
    if (video && saved) {
      try {
        if (Math.abs(video.playbackRate - saved.rate) > 0.001) {
          video.playbackRate = saved.rate;
        }
      } catch (e) {
        /* ignore */
      }
      try {
        if (video.muted !== saved.muted) video.muted = saved.muted;
      } catch (e) {
        /* ignore */
      }
    }
    if (usedSpeed && elapsed > 0.5) {
      var gain = Math.max(0, elapsed * (effectiveSpeed() - 1));
      recordStat(gain, !adCounted);
      adCounted = true;
    }
    adActive = false;
    adStartedAt = 0;
    saved = null;
    usedSpeed = false;
    notifyState();
  }

  function clearEndTimer() {
    if (adClearTimer) {
      clearTimeout(adClearTimer);
      adClearTimer = null;
    }
  }

  function scheduleEnd() {
    if (adClearTimer) return;
    adClearTimer = setTimeout(function () {
      adClearTimer = null;
      if (!isAdPlaying()) endAd(getVideo());
    }, AD_END_DEBOUNCE);
  }

  function tick() {
    var video = getVideo();

    if (!video) {
      if (adActive) scheduleEnd();
      return;
    }

    if (!settings.enabled || isLive()) {
      if (adActive) {
        clearEndTimer();
        endAd(video);
      }
      return;
    }

    var timer = adTimerElement();
    var ad = !!timer || isAdPlaying();

    if (ad) {
      clearEndTimer();
      if (!adActive) startAd(video);

      var seekable = tier !== "free" && !!timer && !isSelfAd();
      var seeked = false;
      if (settings.seek && seekable) {
        var secs = parseRemainingSeconds(timer.textContent);
        if (secs != null && secs > 1) {
          seeked = maybeSeekSkip(video, timer);
        }
      }
      if (!seeked) applySpeedMute(video); // respaldo: acelerar + silenciar

      if (settings.autoClick) tryClickSkip();
    } else if (adActive) {
      scheduleEnd();
    }
  }

  function begin() {
    if (started) return;
    started = true;
    tick();
    setInterval(tick, TICK_MS);
  }

  function applyLicense(res) {
    if (!res) return;
    license = {
      paid: !!res.paid,
      email: res.email || null,
      checkedAt: res.checkedAt || 0,
    };
    betaUser = !!res.betaUser;
    tier = res.tier || appTier(license.paid, betaUser);
  }

  function requestLicense() {
    try {
      chrome.runtime.sendMessage({ type: "getLicense" }, function (res) {
        if (chrome.runtime.lastError || !res) return;
        applyLicense(res);
      });
    } catch (e) {
      /* sin contexto de extension */
    }
  }

  function boot() {
    loadQuota();
    requestLicense();
    try {
      chrome.storage.sync.get(DEFAULTS, function (res) {
        settings = Object.assign({}, DEFAULTS, res || {});
        begin();
      });
    } catch (e) {
      begin();
    }
  }

  try {
    chrome.storage.onChanged.addListener(function (changes, area) {
      if (area === "local") {
        if (changes.license && changes.license.newValue) {
          var lic = changes.license.newValue;
          license = {
            paid: !!lic.paid,
            email: lic.email || null,
            checkedAt: lic.checkedAt || 0,
          };
          tier = appTier(license.paid, betaUser);
        }
        if (changes.betaUser) {
          betaUser = !!changes.betaUser.newValue;
          tier = appTier(license.paid, betaUser);
        }
        if (changes.skipQuota && changes.skipQuota.newValue) {
          skipQuota = changes.skipQuota.newValue;
        }
        return;
      }
      if (area !== "sync") return;
      for (var k in DEFAULTS) {
        if (Object.prototype.hasOwnProperty.call(changes, k)) {
          settings[k] = changes[k].newValue;
        }
      }
    });
  } catch (e) {
    /* ignore */
  }

  try {
    chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
      if (msg && msg.type === "getState") {
        sendResponse({
          enabled: settings.enabled,
          skipping: adActive,
          hasPlayer: !!getVideo(),
          live: isLive(),
          paid: tier === "pro",
          tier: tier,
          skipsLeft: skipsLeft(),
          skipLimit: appSkipLimit(tier),
        });
      }
    });
  } catch (e) {
    /* ignore */
  }

  boot();
})();
