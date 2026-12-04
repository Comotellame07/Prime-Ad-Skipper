// Prime Ad Skipper (Vivaldi) - popup
"use strict";

var DEFAULTS = { enabled: true, seek: true, speed: 16, mute: true, autoClick: true };
var FREE_MAX_SPEED = 8;
var PAYWALL_URL = "https://comotellame07.github.io/Prime-Ad-Skipper/terms.html";

var savedSettings = Object.assign({}, DEFAULTS);
var license = { paid: false, email: null };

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

function setStatus(text, state) {
  var el = $("status");
  if (!el) return;
  el.textContent = text;
  el.dataset.state = state;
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
        chrome.tabs.sendMessage(tab.id, { type: "getState" }, function (state) {
          if (chrome.runtime.lastError || !state) {
            setStatus("Abre un video de Prime Video", "idle");
            return;
          }
          if (!state.enabled) {
            setStatus("Desactivado", "off");
          } else if (state.skipping) {
            setStatus("Saltando anuncio...", "on");
          } else if (state.live) {
            setStatus("En vivo: no hay anuncios que saltar", "idle");
          } else if (state.hasPlayer) {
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

// Refleja el estado de la licencia en toda la interfaz.
function applyLicenseUI() {
  var paid = !!license.paid;
  var card = $("premiumCard");
  if (card) card.dataset.state = paid ? "paid" : "free";

  $("planBadge").textContent = paid ? "PREMIUM" : "GRATIS";
  $("planTitle").textContent = paid ? "Premium activo" : "Aceleración hasta 8x";
  if (paid) {
    $("planSub").textContent = license.email
      ? license.email
      : "Saltos instantáneos y estadísticas desbloqueados.";
  } else {
    $("planSub").textContent = "Saltos instantáneos y estadísticas con Premium.";
  }
  $("buy").hidden = paid;

  var seek = $("seek");
  seek.disabled = !paid;
  $("seekLock").hidden = paid;
  seek.checked = paid ? !!savedSettings.seek : false;

  var max = paid ? 16 : FREE_MAX_SPEED;
  var speed = Math.round(Number(savedSettings.speed) || 16);
  if (speed > max) speed = max;
  $("speed").max = String(max);
  $("speed").value = String(speed);
  $("speedVal").textContent = speed + "x";
  $("speedMax").textContent = max + "x";

  var stats = $("stats");
  stats.classList.toggle("locked", !paid);
  $("statsLocked").hidden = paid;
  $("reset").disabled = !paid;

  if (paid) {
    loadStats();
  } else {
    $("ads").textContent = "—";
    $("saved").textContent = "—";
  }
}

function loadLicense(refresh) {
  try {
    chrome.runtime.sendMessage({ type: "getLicense", refresh: !!refresh }, function (res) {
      if (chrome.runtime.lastError || !res) return;
      license = { paid: !!res.paid, email: res.email || null };
      applyLicenseUI();
    });
  } catch (e) {
    /* sin contexto de extension */
  }
}

function loadSettings() {
  chrome.storage.sync.get(DEFAULTS, function (res) {
    savedSettings = Object.assign({}, DEFAULTS, res || {});
    $("enabled").checked = savedSettings.enabled;
    $("mute").checked = savedSettings.mute;
    $("autoClick").checked = savedSettings.autoClick;
    applyLicenseUI();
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

function openPayment() {
  try {
    chrome.runtime.sendMessage({ type: "openPayment" });
  } catch (e) {
    /* ignore */
  }
}

document.addEventListener("DOMContentLoaded", function () {
  loadSettings();
  loadLicense(true);

  chrome.storage.onChanged.addListener(function (changes, area) {
    if (area === "local" && changes.license && changes.license.newValue) {
      var lic = changes.license.newValue;
      license = { paid: !!lic.paid, email: lic.email || null };
      applyLicenseUI();
    }
  });

  $("enabled").addEventListener("change", function (e) {
    save("enabled", e.target.checked);
    updateStatus();
  });
  $("seek").addEventListener("change", function (e) {
    if (!license.paid) {
      e.target.checked = false;
      openPayment();
      return;
    }
    save("seek", e.target.checked);
  });
  // La fila completa abre el pago cuando el salto está bloqueado.
  $("seekRow").addEventListener("click", function (e) {
    if (!license.paid) {
      e.preventDefault();
      openPayment();
    }
  });
  $("mute").addEventListener("change", function (e) {
    save("mute", e.target.checked);
  });
  $("autoClick").addEventListener("change", function (e) {
    save("autoClick", e.target.checked);
  });
  $("speed").addEventListener("input", function (e) {
    var max = license.paid ? 16 : FREE_MAX_SPEED;
    var v = Math.min(max, Math.max(2, Number(e.target.value) || 2));
    e.target.value = String(v);
    $("speedVal").textContent = v + "x";
    save("speed", v);
  });
  $("buy").addEventListener("click", openPayment);
  $("restore").addEventListener("click", function () {
    try {
      chrome.runtime.sendMessage({ type: "openLogin" });
    } catch (e) {
      /* ignore */
    }
  });
  $("reset").addEventListener("click", function () {
    if (!license.paid) return;
    chrome.storage.local.set({ stats: { ads: 0, savedSeconds: 0 } });
    loadStats();
  });
});
