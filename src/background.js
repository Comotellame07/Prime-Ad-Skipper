// Stream Ad Skipper - background
// En Chrome se ejecuta como service worker; en Firefox, como pagina de eventos
// (manifest.background.scripts). Mantiene la insignia "AD" y resuelve el nivel
// del usuario: "free", "beta" (conservado para siempre) o "pro".
//
// La beta no cobra ni hace peticiones de red: paywallEnabled = false en
// config.js. La version con ExtPay queda etiquetada en v1.2.0-paywall.

if (typeof importScripts === "function") {
  // Chrome no carga background.scripts; en Firefox config.js ya viene en el
  // manifest y esta funcion no existe.
  importScripts("config.js");
}

var DEFAULT_LICENSE = { paid: false, email: null, checkedAt: 0 };

function openTab(url) {
  try {
    chrome.tabs.create({ url: url });
  } catch (e) {
    /* pestana no disponible */
  }
}

function readLicense(cb) {
  try {
    chrome.storage.local.get({ license: DEFAULT_LICENSE }, function (res) {
      cb((res && res.license) || DEFAULT_LICENSE);
    });
  } catch (e) {
    cb(DEFAULT_LICENSE);
  }
}

function readLocalBeta(cb) {
  try {
    chrome.storage.local.get({ betaUser: null }, function (res) {
      cb((res && res.betaUser) || null);
    });
  } catch (e) {
    cb(null);
  }
}

// La marca de beta vive en local; sync sirve para recuperarla tras reinstalar.
function restoreBetaStamp(cb) {
  readLocalBeta(function (localStamp) {
    if (localStamp) return cb(true);
    try {
      chrome.storage.sync.get({ betaUser: null }, function (res) {
        var stamp = (res && res.betaUser) || null;
        if (!stamp) return cb(false);
        try {
          chrome.storage.local.set({ betaUser: stamp });
        } catch (e) {
          /* ignore */
        }
        cb(true);
      });
    } catch (e) {
      cb(false);
    }
  });
}

function ensureBetaStamp(cb) {
  if (!APP_CONFIG.betaBuild) return restoreBetaStamp(cb);
  restoreBetaStamp(function (hasStamp) {
    if (hasStamp) return cb(true);
    var stamp = {
      at: Date.now(),
      version: chrome.runtime.getManifest().version,
    };
    try {
      chrome.storage.local.set({ betaUser: stamp }, function () {
        try {
          chrome.storage.sync.set({ betaUser: stamp });
        } catch (e) {
          /* sync no disponible */
        }
        cb(true);
      });
    } catch (e) {
      cb(true);
    }
  });
}

function currentTier(cb) {
  ensureBetaStamp(function (betaUser) {
    readLicense(function (license) {
      var paid = !!APP_CONFIG.paywallEnabled && !!license.paid;
      cb({
        paid: paid,
        email: paid ? license.email || null : null,
        betaUser: !!betaUser,
        tier: appTier(paid, betaUser),
        proPrice: APP_CONFIG.proPrice,
        checkedAt: license.checkedAt || 0,
      });
    });
  });
}

function setBadge(tabId, skipping) {
  try {
    chrome.action.setBadgeBackgroundColor({ tabId: tabId, color: "#ff9900" });
    chrome.action.setBadgeText({ tabId: tabId, text: skipping ? "AD" : "" });
  } catch (e) {
    /* pestana cerrada o sin permisos */
  }
}

chrome.runtime.onInstalled.addListener(function () {
  ensureBetaStamp(function () {
    /* solo asegura la marca */
  });
});

try {
  chrome.runtime.onStartup.addListener(function () {
    ensureBetaStamp(function () {
      /* solo asegura la marca */
    });
  });
} catch (e) {
  /* onStartup no disponible */
}

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || !msg.type) return;

  if (msg.type === "adState") {
    var tabId = sender && sender.tab ? sender.tab.id : null;
    if (tabId != null) setBadge(tabId, !!msg.skipping);
    return;
  }

  if (msg.type === "getLicense") {
    currentTier(sendResponse);
    return true;
  }

  // En la beta no existe pasarela de pago: ambos botones abren la lista de
  // espera de Pro (o el ancla del repositorio mientras no haya formulario).
  if (msg.type === "openPayment" || msg.type === "openLogin") {
    openTab(appProUrl());
  }
});
