// Genera copias de prueba del popup con la API de extension simulada.
// Uso: node scripts/build-popup-tests.js
// Salida: src/popup/__test-<caso>.html (borrar antes de empaquetar)
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const popupHtml = fs.readFileSync(path.join(root, "src/popup/popup.html"), "utf8");
const configJs = fs.readFileSync(path.join(root, "src/config.js"), "utf8");

const cases = {
  free: { tier: "free", used: 0 },
  "beta-full": { tier: "beta", used: 0 },
  "beta-empty": { tier: "beta", used: 10 },
  pro: { tier: "pro", used: 10 },
};

for (const [name, c] of Object.entries(cases)) {
  const stub = `<script>
window.chrome = {
  storage: {
    sync: {
      get: function (defaults, cb) {
        cb(Object.assign({}, defaults, { enabled: true, speed: 16, mute: true, autoClick: true, seek: true }));
      },
      set: function () {},
    },
    local: {
      get: function (defaults, cb) {
        cb(Object.assign({}, defaults, {
          skipQuota: { day: appTodayKey(), used: ${c.used} },
          stats: { ads: 4, savedSeconds: 95 },
        }));
      },
      set: function () {},
    },
    onChanged: { addListener: function () {} },
  },
  runtime: {
    lastError: null,
    sendMessage: function (msg, cb) {
      if (msg.type === "getLicense") {
        cb({ paid: ${c.tier === "pro"}, email: null, betaUser: ${c.tier !== "free"}, tier: "${c.tier}", proPrice: "2,99 EUR", checkedAt: 0 });
      } else if (cb) {
        cb({});
      }
    },
  },
  tabs: {
    query: function (q, cb) {
      cb([{ id: 1 }]);
    },
    sendMessage: function (id, msg, cb) {
      cb({ enabled: true, skipping: false, hasPlayer: true, live: false, tier: "${c.tier}", skipsLeft: 7, skipLimit: 10 });
    },
  },
};
</script>`;

  const html = popupHtml.replace(
    '<script src="../config.js"></script>',
    `${stub}<script>\n${configJs}\n</script>`
  );
  const out = path.join(root, "src/popup", `__test-${name}.html`);
  fs.writeFileSync(out, html, "utf8");
  console.log(`OK -> ${out}`);
}
