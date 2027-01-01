// Semua kalimat bersuara pelayanan maid & nilai karaoke -> JSON (dipakai maid.py). Server: python3 -m http.server 8765
import { createRequire } from "module"; import fs from "fs";
const { chromium } = createRequire(import.meta.url)("playwright"), b = await chromium.launch(), p = await b.newPage(), B = process.env.B || "http://localhost:8765/";
await p.goto(B + "bio.html"); const k = await p.evaluate(async (B) => (await import(B + "js/main-maid.js")).daftarKalimat(), B); await b.close();
const nilai = [...fs.readFileSync(new URL("../../js/main-karaoke.js", import.meta.url), "utf8").match(/nl >= 88 \?.*?;/s)[0].matchAll(/\["([^"]+)", "/g)].map(m => m[1]);
k.m.push("お帰[かえ]りなさいませ！", "おいしい！", ...nilai); console.log(JSON.stringify(k));
