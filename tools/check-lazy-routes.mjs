// Cek: daftar rute lazy-load di index.html (_LAZY.*.names) sama persis dengan kunci *_ROUTES yang diekspor modul.
// Jalankan: node tools/check-lazy-routes.mjs   (dipakai CI .github/workflows/check.yml)
import { readFileSync } from "node:fs";
const idx = readFileSync("index.html", "utf8");
const lazy = idx.slice(idx.indexOf("const _LAZY = {"), idx.indexOf("const _lazyP = {};"));
const namesOf = (k) => { const m = new RegExp(`\\b${k}: \\{ names: \\[([^\\]]*)\\]`).exec(lazy); if (!m) throw new Error("_LAZY." + k + " tidak ada"); return JSON.parse("[" + m[1] + "]"); };
const keysOf = (file, exp) => {
  const src = readFileSync(file, "utf8"); const i = src.indexOf(`export const ${exp} = {`); if (i < 0) throw new Error(exp + " tidak ada di " + file);
  const body = src.slice(i, src.indexOf("};", i));   // objek rute ditutup "};" pertama
  return [...body.matchAll(/(?:^|[{,]\s*)(?:"([a-z0-9-]+)"|([a-z][a-zA-Z0-9]*))\s*:/gm)].map(m => m[1] || m[2]);
};
const want = {
  kana: keysOf("js/kana-center.js", "KANA_ROUTES"),
  kaiwa: keysOf("js/kaiwa.js", "KAIWA_ROUTES"),
  game: keysOf("js/game-center.js", "GAME_ROUTES"),
  dialek: keysOf("js/dialek.js", "DIALEK_ROUTES"),
  peta: keysOf("js/peta.js", "PETA_ROUTES"),
  cerita: keysOf("js/cerita.js", "CERITA_ROUTES"),
  info: keysOf("js/info-jepang.js", "INFO_ROUTES"),
  ssw: keysOf("js/ssw.js", "SSW_ROUTES"),
  jft: keysOf("js/jft.js", "JFT_ROUTES"),
  silabus: keysOf("js/silabus-harian.js", "SILABUS_ROUTES"),
  mensetsu: [...keysOf("js/mensetsu.js", "MENSETSU_ROUTES"), ...keysOf("js/mensetsu-prep.js", "PREP_ROUTES"), ...keysOf("js/mensetsu-flash.js", "FLASH_ROUTES")],
};
let bad = 0;
for (const [k, w] of Object.entries(want)) {
  const have = namesOf(k), a = [...new Set(w)].sort(), b = [...have].sort();
  if (JSON.stringify(a) !== JSON.stringify(b)) { bad++; console.error(`❌ ${k}: modul=${a.join(",")} | index=${b.join(",")}`); }
  else console.log(`✅ ${k}: ${a.length} rute`);
}
process.exit(bad ? 1 : 0);
