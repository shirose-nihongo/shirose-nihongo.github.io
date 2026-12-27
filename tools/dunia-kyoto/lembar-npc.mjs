// Potret lembar sprite (8 arah x 3 langkah) semua NPC -> assets/dunia/npc-lembar/<id>.webp. Ulangi bila rupa NPC atau karakter-3d.js berubah.
// Warga juga dipotret dengan baju siang & malam (<id>-siang, <id>-malam). Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/dunia-kyoto/lembar-npc.mjs <folder-keluaran> [bagian/jumlah]
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/", keluar = process.argv[2], [bagian, jumlah] = (process.argv[3] || "0/1").split("/").map(Number);
const br = await chromium.launch(), pg = await br.newPage();
await pg.goto(B + "bio.html"); fs.mkdirSync(keluar, { recursive: true });
const id = await pg.evaluate(async B => { const { NPC, busanaAda } = await import(B + "js/dunia-npc.js"); return Object.keys(NPC).filter(i => NPC[i].rupa).flatMap(i => busanaAda(i) ? [i, i + "-siang", i + "-malam"] : [i]); }, B);
const hanya = process.env.HANYA ? new RegExp(process.env.HANYA) : null;
for (const i of id.filter(i => !hanya || hanya.test(i)).filter((_, u) => u % jumlah === bagian)) {
  const url = await pg.evaluate(async ([B, i]) => {
    const { ambil } = await import(B + "js/sprite-3d.js"), { lawanNpc, karBusana } = await import(B + "js/dunia-npc.js"), [, n, w] = i.match(/^(.*?)(?:-(siang|malam))?$/);
    return (await ambil(w ? karBusana(n, w) : lawanNpc(n).kar, .5, true)).k.toDataURL("image/webp", .86);
  }, [B, i]);
  fs.writeFileSync(`${keluar}/${i}.webp`, Buffer.from(url.split(",")[1], "base64")); console.log(i);
}
await br.close();
