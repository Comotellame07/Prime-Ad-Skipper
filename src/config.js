// Stream Ad Skipper - configuracion compartida
// Se carga antes que background.js (importScripts / background.scripts),
// antes que content.js (content_scripts) y antes que popup.js (<script>).
// Fuente unica de verdad para marca, niveles y limites.

var APP_CONFIG = {
  brand: "Stream Ad Skipper",
  repoUrl: "https://github.com/Comotellame07/Prime-Ad-Skipper",

  // Formulario de lista de espera de Pro. Si esta vacio se usa el ancla del repo.
  proUrl: "",
  proPrice: "2,99 €",

  // true mientras la beta este abierta: todo el que instale queda marcado como
  // usuario de beta y conserva su nivel para siempre.
  betaBuild: true,

  // El cobro (ExtPay) no se activa en la beta. No hay llamadas de red.
  paywallEnabled: false,

  freeMaxSpeed: 8,
  betaMaxSpeed: 16,
  betaSkipLimit: 10,
  statsProOnly: true,
};

// Clave de dia local (YYYY-MM-DD) para la cuota diaria.
function appTodayKey(now) {
  var d = new Date(now || Date.now());
  var month = String(d.getMonth() + 1);
  var day = String(d.getDate());
  return (
    d.getFullYear() +
    "-" +
    (month.length < 2 ? "0" + month : month) +
    "-" +
    (day.length < 2 ? "0" + day : day)
  );
}

// Niveles: "free" (8x, sin saltos), "beta" (16x, saltos limitados) y "pro".
function appTier(paid, betaUser) {
  if (paid) return "pro";
  return betaUser ? "beta" : "free";
}

function appSpeedCap(tier) {
  if (tier === "pro" || tier === "beta") return APP_CONFIG.betaMaxSpeed;
  return APP_CONFIG.freeMaxSpeed;
}

// Infinity = sin limite.
function appSkipLimit(tier) {
  if (tier === "pro") return Infinity;
  if (tier === "beta") return APP_CONFIG.betaSkipLimit;
  return 0;
}

function appProUrl() {
  return APP_CONFIG.proUrl || APP_CONFIG.repoUrl + "#pro";
}
