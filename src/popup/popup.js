// Stream Ad Skipper - popup
// Tres niveles: gratis (8x, sin saltos), beta (16x + cuota diaria, permanente)
// y Pro (saltos ilimitados + estadísticas).
"use strict";

var DEFAULTS = { enabled: true, seek: true, speed: 16, mute: true, autoClick: true };

var savedSettings = Object.assign({}, DEFAULTS);
var state = {
  tier: "free",
  paid: false,
  betaUser: false,
  quotaDay: "",
  quotaUsed: 0,
};

function $(id) {
  return document.getElementById(id);
}

function fmtTime(sec) {
  sec = Math.round(Number(sec) || 0);
  if (sec < 60) return sec + " s";
  var m = Math.floor(sec / 60);
  var s = sec % 60;
  if (m < 60) return m + " min " + s + " s";
  var h = Math.floor(m / 60);
  m = m % 60;
  return h + " h " + m + " min";
}

function setStatus(text, value) {
  var el = $("status");
  if (!el) return;
  el.textContent = text;
  el.dataset.state = value;
}

function updateStatus() {
  if (!$("enabled").checked) {
    setStatus("Desactivado", "off");
    return;
  }
  try {
    chrome.tabs.query({ active: true, currentWindow: true }, function (tabs) {
      var tab = tabs && tabs[0];
      if (!tab || tab.id == null) {
        setStatus("Activo", "on");
        return;
      }
      try {
        chrome.tabs.sendMessage(tab.id, { type: "getState" }, function (info) {
          if (chrome.runtime.lastError || !info) {
            setStatus("Abre un video de Prime Video", "idle");
            return;
          }
          if (!info.enabled) {
            setStatus("Desactivado", "off");
          } else if (info.skipping) {
            setStatus("Saltando anuncio...", "on");
          } else if (info.live) {
            setStatus("En vivo: no hay anuncios que saltar", "idle");
          } else if (info.hasPlayer) {
            setStatus("Activo (reproduciendo)", "on");
          } else {
            setStatus("Activo (esperando video)", "idle");
          }
        });
      } catch (e) {
        setStatus("Activo", "on");
      }
    });
  } catch (e) {
    setStatus("Activo", "on");
  }
}

function quotaUsedToday() {
  return state.quotaDay === appTodayKey() ? Number(state.quotaUsed) || 0 : 0;
}

function skipsLeft() {
  if (state.tier === "pro") return Infinity;
  var limit = appSkipLimit(state.tier);
  if (!isFinite(limit)) return Infinity;
  return Math.max(0, limit - quotaUsedToday());
}

function tierCopy() {
  if (state.tier === "pro") {
    return {
      badge: "PRO",
      title: "Pro activo",
      sub: "Saltos ilimitados y estadísticas.",
    };
  }
  if (state.tier === "beta") {
    return {
      badge: "BETA",
      title: APP_CONFIG.betaMaxSpeed + "x + " + APP_CONFIG.betaSkipLimit + " saltos al día",
      sub: "Nivel beta: se queda contigo para siempre.",
    };
  }
  return {
    badge: "GRATIS",
    title: "Hasta " + APP_CONFIG.freeMaxSpeed + "x + silencio",
    sub: "Saltos instantáneos y estadísticas en Pro.",
  };
}

function render() {
  var copy = tierCopy();
  var card = $("premiumCard");
  if (card) card.dataset.state = state.tier;

  $("planBadge").textContent = copy.badge;
  $("planTitle").textContent = copy.title;
  $("planSub").textContent = copy.sub;
  $("buy").hidden = state.tier === "pro";

  var left = skipsLeft();
  var seekAvailable =
    state.tier === "pro" || (state.tier === "beta" && left > 0);

  var seek = $("seek");
  seek.disabled = state.tier === "free";
  seek.checked = seekAvailable ? !!savedSettings.seek : false;
  $("seekLock").hidden = state.tier !== "free";

  var note = $("seekNote");
  if (note) {
    if (state.tier === "beta" && left <= 0) {
      note.hidden = false;
      note.textContent =
        "Sin saltos hasta mañana: sigue acelerando a " +
        APP_CONFIG.betaMaxSpeed +
        "x.";
    } else if (state.tier === "free") {
      note.hidden = false;
      note.textContent = "Los saltos instantáneos son de Pro.";
    } else {
      note.hidden = true;
      note.textContent = "";
    }
  }

  var quotaRow = $("quotaRow");
  if (quotaRow) {
    quotaRow.hidden = state.tier !== "beta";
    if (state.tier === "beta") {
      var limit = appSkipLimit("beta");
      var quotaVal = $("quotaVal");
      quotaVal.textContent = left + "/" + limit;
      quotaVal.classList.toggle("depleted", left <= 0);
    }
  }

  var cap = appSpeedCap(state.tier);
  var speed = Math.round(Number(savedSettings.speed) || cap);
  if (speed > cap) speed = cap;
  $("speed").max = String(cap);
  $("speed").value = String(speed);
  $("speedVal").textContent = speed + "x";
  $("speedMax").textContent = cap + "x";

  var stats = $("stats");
  var isPro = state.tier === "pro";
  stats.classList.toggle("locked", !isPro);
  $("statsLocked").hidden = isPro;
  $("reset").disabled = !isPro;

  if (isPro) {
    loadStats();
  } else {
    $("ads").textContent = "—";
    $("saved").textContent = "—";
  }

  var footer = $("footerNote");
  if (footer) {
    if (state.tier === "pro") {
      footer.textContent = "Pro activo: sin cuentas ni rastreo. No afiliado a Amazon.";
    } else if (state.tier === "beta") {
      footer.textContent =
        "Beta gratuita para ti: sin cuentas ni rastreo. No afiliado a Amazon.";
    } else {
      footer.textContent = "Gratis, sin cuentas ni rastreo. No afiliado a Amazon.";
    }
  }
}

function loadLicense() {
  try {
    chrome.runtime.sendMessage({ type: "getLicense" }, function (res) {
      if (chrome.runtime.lastError || !res) return;
      state.paid = !!res.paid;
      state.betaUser = !!res.betaUser;
      state.tier = res.tier || appTier(state.paid, state.betaUser);
      render();
    });
  } catch (e) {
    /* sin contexto de extension */
  }
}

function loadQuota() {
  try {
    chrome.storage.local.get({ skipQuota: null }, function (res) {
      var q = res && res.skipQuota;
      state.quotaDay = q && q.day ? q.day : "";
      state.quotaUsed = q && typeof q.used === "number" ? q.used : 0;
      render();
    });
  } catch (e) {
    /* ignore */
  }
}

function loadSettings() {
  chrome.storage.sync.get(DEFAULTS, function (res) {
    savedSettings = Object.assign({}, DEFAULTS, res || {});
    $("enabled").checked = savedSettings.enabled;
    $("mute").checked = savedSettings.mute;
    $("autoClick").checked = savedSettings.autoClick;
    render();
    updateStatus();
  });
}

function loadStats() {
  chrome.storage.local.get({ stats: { ads: 0, savedSeconds: 0 } }, function (res) {
    var s = (res && res.stats) || { ads: 0, savedSeconds: 0 };
    $("ads").textContent = s.ads || 0;
    $("saved").textContent = fmtTime(s.savedSeconds);
  });
}

function save(key, value) {
  var obj = {};
  obj[key] = value;
  savedSettings[key] = value;
  chrome.storage.sync.set(obj);
}

function openPro() {
  try {
    chrome.runtime.sendMessage({ type: "openPayment" });
  } catch (e) {
    /* ignore */
  }
}

document.addEventListener("DOMContentLoaded", function () {
  loadSettings();
  loadLicense();
  loadQuota();

  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area === "local") {
      if (changes.skipQuota && changes.skipQuota.newValue) {
        var q = changes.skipQuota.newValue;
        state.quotaDay = q.day || "";
        state.quotaUsed = typeof q.used === "number" ? q.used : 0;
        render();
      }
      if (changes.betaUser || changes.license) {
        loadLicense();
      }
    }
    if (area === "sync") {
      for (var k in DEFAULTS) {
        if (Object.prototype.hasOwnProperty.call(changes, k)) {
          savedSettings[k] = changes[k].newValue;
        }
      }
    }
  });

  $("enabled").addEventListener("change", function (e) {
    save("enabled", e.target.checked);
    updateStatus();
  });
  $("seek").addEventListener("change", function (e) {
    if (state.tier === "free") {
      e.target.checked = false;
      openPro();
      return;
    }
    if (state.tier === "beta" && skipsLeft() <= 0) {
      e.target.checked = false;
      openPro();
      return;
    }
    save("seek", e.target.checked);
  });
  $("seekRow").addEventListener("click", function (e) {
    if (state.tier === "free" || (state.tier === "beta" && skipsLeft() <= 0)) {
      e.preventDefault();
      openPro();
    }
  });
  $("mute").addEventListener("change", function (e) {
    save("mute", e.target.checked);
  });
  $("autoClick").addEventListener("change", function (e) {
    save("autoClick", e.target.checked);
  });
  $("speed").addEventListener("input", function (e) {
    var cap = appSpeedCap(state.tier);
    var v = Math.min(cap, Math.max(2, Number(e.target.value) || 2));
    e.target.value = String(v);
    $("speedVal").textContent = v + "x";
    save("speed", v);
  });
  $("buy").addEventListener("click", openPro);
  $("proLink").addEventListener("click", openPro);
  $("reset").addEventListener("click", function () {
    if (state.tier !== "pro") return;
    chrome.storage.local.set({ stats: { ads: 0, savedSeconds: 0 } });
    loadStats();
  });
});
