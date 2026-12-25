// node potret.mjs contoh 1,5,9        -> uji/t.jpg
// node potret.mjs render <bagian> <jumlah> -> f/00001.jpg (rentang berurutan; lewati yang sudah ada)
import { createRequire } from "module"; import http from "http"; import fs from "fs"; import path from "path";
const { chromium } = createRequire("/opt/node22/lib/node_modules/")("playwright");
const D = import.meta.dirname, [, , mode, a, b] = process.argv, FPS = 30;
const jenis = { ".js": "text/javascript", ".html": "text/html", ".css": "text/css", ".woff2": "font/woff2" };
const s = http.createServer((q, r) => { const f = path.join(D, decodeURIComponent(q.url.split("?")[0])); if (!f.startsWith(D) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { "content-type": jenis[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(r); }).listen(0, "127.0.0.1");
await new Promise(o => s.on("listening", o));
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }), pg = await br.newPage({ viewport: { width: 1080, height: 1920 } });
pg.on("console", m => m.type() === "error" && console.log(m.text().slice(0, 400))); pg.on("pageerror", e => console.log(e.message));
await pg.goto(`http://127.0.0.1:${s.address().port}/index.html`); await pg.waitForFunction("window.OK", null, { timeout: 60000 });
const ok = await pg.evaluate("window.OK"); if (ok !== 1) { console.log(ok); process.exit(1); }
const foto = async (t, f) => { await pg.evaluate(t => renderAt(t), t); await pg.screenshot({ path: f, type: "jpeg", quality: 93 }); };
if (mode === "contoh") { fs.mkdirSync(D + "/uji", { recursive: true }); for (const t of a.split(",")) { const m = Date.now(); await foto(+t, `${D}/uji/${t}.jpg`); console.log(t, Date.now() - m, "ms"); } }
else { fs.mkdirSync(D + "/f", { recursive: true }); const n = Math.round(await pg.evaluate("T.habis") * FPS); for (let i = Math.floor(n * a / b); i < Math.floor(n * (+a + 1) / b); i++) { const f = `${D}/f/${String(i).padStart(5, "0")}.jpg`; if (!fs.existsSync(f)) { await foto(i / FPS, f + ".tmp.jpg"); fs.renameSync(f + ".tmp.jpg", f); } } console.log("bagian", a, "selesai"); }
await br.close(); process.exit(0);
