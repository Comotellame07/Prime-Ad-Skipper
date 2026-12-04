// Pruebas rapidas de la logica de niveles y cuota (sin navegador).
const fs = require("fs");
const vm = require("vm");
const assert = require("assert");

const root = require("path").resolve(__dirname, "..");
const sandbox = { Date, console, isFinite, Infinity, Math, String, Number };
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(`${root}/src/config.js`, "utf8"), sandbox);

const {
  APP_CONFIG,
  appTodayKey,
  appTier,
  appSpeedCap,
  appSkipLimit,
  appProUrl,
} = sandbox;

assert.strictEqual(APP_CONFIG.betaBuild, true, "betaBuild debe estar activo en la beta");
assert.strictEqual(APP_CONFIG.paywallEnabled, false, "el paywall debe estar dormido");
assert.strictEqual(appTier(false, false), "free");
assert.strictEqual(appTier(false, true), "beta");
assert.strictEqual(appTier(true, false), "pro");
assert.strictEqual(appTier(true, true), "pro");

assert.strictEqual(appSpeedCap("free"), 8);
assert.strictEqual(appSpeedCap("beta"), 16);
assert.strictEqual(appSpeedCap("pro"), 16);

assert.strictEqual(appSkipLimit("free"), 0);
assert.strictEqual(appSkipLimit("beta"), 10);
assert.strictEqual(appSkipLimit("pro"), Infinity);

const key = appTodayKey(new Date(2026, 0, 5, 23, 59).getTime());
assert.strictEqual(key, "2026-01-05", "clave de dia local con cero a la izquierda");
assert.strictEqual(appTodayKey(new Date(2026, 11, 31, 0, 1).getTime()), "2026-12-31");

assert.ok(appProUrl().startsWith("https://github.com/"), "sin formulario se usa el repo");

// La cuota diaria se reinicia al cambiar el dia (misma logica que content.js/popup.js).
function skipsLeft(tier, quota) {
  if (tier === "pro") return Infinity;
  const limit = appSkipLimit(tier);
  const used = quota.day === appTodayKey() ? quota.used : 0;
  return Math.max(0, limit - used);
}
assert.strictEqual(skipsLeft("beta", { day: appTodayKey(), used: 0 }), 10);
assert.strictEqual(skipsLeft("beta", { day: appTodayKey(), used: 4 }), 6);
assert.strictEqual(skipsLeft("beta", { day: appTodayKey(), used: 10 }), 0);
assert.strictEqual(skipsLeft("beta", { day: appTodayKey(), used: 12 }), 0);
assert.strictEqual(skipsLeft("beta", { day: "2020-01-01", used: 10 }), 10, "otro dia reinicia");
assert.strictEqual(skipsLeft("free", { day: appTodayKey(), used: 0 }), 0);

// La velocidad efectiva nunca supera el tope del nivel.
function effectiveSpeed(tier, configured) {
  return Math.min(Math.max(configured, 0.1), appSpeedCap(tier));
}
assert.strictEqual(effectiveSpeed("free", 16), 8);
assert.strictEqual(effectiveSpeed("beta", 16), 16);
assert.strictEqual(effectiveSpeed("pro", 16), 16);
assert.strictEqual(effectiveSpeed("beta", 4), 4);

// Los archivos del paquete existen.
for (const file of [
  "manifest.json",
  "LICENSE",
  "src/config.js",
  "src/content.js",
  "src/background.js",
  "src/popup/popup.html",
  "src/popup/popup.css",
  "src/popup/popup.js",
]) {
  assert.ok(fs.existsSync(`${root}/${file}`), `falta ${file}`);
}

// El manifest es valido y apunta a archivos existentes.
const manifest = JSON.parse(fs.readFileSync(`${root}/manifest.json`, "utf8"));
assert.strictEqual(manifest.manifest_version, 3);
assert.strictEqual(manifest.name, "Stream Ad Skipper");
assert.ok(manifest.version.startsWith("1.3."));
assert.ok(manifest.description.length <= 132, "descripcion <= 132");
assert.deepStrictEqual(manifest.permissions, ["storage"]);
assert.ok(!manifest.host_permissions, "sin host_permissions extra");
assert.ok(manifest.browser_specific_settings.gecko.id);
assert.deepStrictEqual(
  manifest.browser_specific_settings.gecko.data_collection_permissions.required,
  ["none"]
);
assert.ok(manifest.content_scripts[0].js.includes("src/config.js"));
assert.ok(manifest.background.scripts.includes("src/config.js"));

// No quedan restos del paywall en el codigo empaquetado.
for (const file of ["src/background.js", "src/content.js", "src/popup/popup.js"]) {
  const src = fs.readFileSync(`${root}/${file}`, "utf8");
  assert.ok(!/ExtPay\s*\(/.test(src), `${file} no debe inicializar ExtPay`);
  assert.ok(!/vendor\/ExtPay/.test(src), `${file} no debe cargar ExtPay`);
  assert.ok(!/license\.paid\s*$/.test(src), `${file} no debe depender de license.paid`);
}

console.log("OK: logica de niveles, cuota y manifest");
