// Prime Ad Skipper (Vivaldi) - service worker
// Gestiona la insignia "AD" durante un anuncio y el estado de licencia Premium
// (ExtensionPay / ExtPay.js). La licencia se cachea para funcionar sin conexion.

importScripts("vendor/ExtPay.js");

var EXTPAY_ID = "prime-ad-skipper";
var extpay = ExtPay(EXTPAY_ID);
extpay.startBackground();

var LICENSE_CACHE_MS = 12 * 60 * 60 * 1000; // 12 h
var DEFAULT_LICENSE = { paid: false, email: null, checkedAt: 0 };
var TERMS_URL = "https://comotellame07.github.io/Prime-Ad-Skipper/terms.html";

function openTab(url) {
  try {
    chrome.tabs.create({ url: url });
  } catch (e) {
    /* ignore */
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

function writeLicense(license, cb) {
  try {
    chrome.storage.local.set({ license: license }, function () {
      if (cb) cb();
    });
  } catch (e) {
    if (cb) cb();
  }
}

// Consulta a ExtensionPay y actualiza la cache. Si falla la red, devuelve la
// ultima licencia conocida (un usuario Premium no pierde el acceso sin conexion).
function fetchLicense(cb) {
  var answered = false;
  function finish(license) {
    if (answered) return;
    answered = true;
    cb(license);
  }
  readLicense(function (cached) {
    var pending;
    try {
      pending = extpay.getUser();
    } catch (e) {
      finish(cached);
      return;
    }
    Promise.resolve(pending)
      .then(function (user) {
        var license = {
          paid: !!(user && user.paid),
          email: (user && user.email) || null,
          checkedAt: Date.now(),
        };
        writeLicense(license, function () {
          finish(license);
        });
      })
      .catch(function () {
        finish(cached);
      });
  });
}

function licenseFor(cb, maxAgeMs) {
  readLicense(function (cached) {
    if (cached && cached.checkedAt && Date.now() - cached.checkedAt < maxAgeMs) {
      cb(cached);
      return;
    }
    fetchLicense(cb);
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

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || !msg.type) return;

  if (msg.type === "adState") {
    var tabId = sender && sender.tab ? sender.tab.id : null;
    if (tabId != null) setBadge(tabId, !!msg.skipping);
    return;
  }

  if (msg.type === "getLicense") {
    var maxAge =
      typeof msg.maxAgeMs === "number" ? msg.maxAgeMs : LICENSE_CACHE_MS;
    if (msg.refresh) fetchLicense(sendResponse);
    else licenseFor(sendResponse, maxAge);
    return true;
  }

  if (msg.type === "openPayment") {
    try {
      var payment = extpay.openPaymentPage(msg.plan || undefined);
      if (payment && payment.catch) {
        // Sin ExtPay configurado o sin red: al menos muestra las condiciones.
        payment.catch(function () {
          openTab(TERMS_URL);
        });
      }
    } catch (e) {
      openTab(TERMS_URL);
    }
    return;
  }

  if (msg.type === "openLogin") {
    try {
      var login = extpay.openLoginPage();
      if (login && login.catch) {
        login.catch(function () {
          openTab(TERMS_URL);
        });
      }
    } catch (e) {
      openTab(TERMS_URL);
    }
  }
});
