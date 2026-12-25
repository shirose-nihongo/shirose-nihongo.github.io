// Potret 8 penjaga tempat dari model 3D game (js/karakter-3d.js) -> assets/dunia/npc3d-<nama>.webp
// Jalankan: python3 -m http.server 8765 lalu NODE_PATH=$(npm root -g) node tools/dunia-kyoto/npc3d.mjs <folder-keluaran>
import fs from "fs";
import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright");
const B = process.env.B || "http://localhost:8765/", keluar = process.argv[2];
const k = (skinTone, hairColor, equipped, lain = {}) => ({ skinTone, hairColor, equipped, ...lain }), cewek = { body: "female" };
const NPC = {
  raja: k("light", "#f1ede4", { rambut: "medium", pakaian: "set_raja_pakaian", aksesori: "set_raja_aksesori", sepatu: "set_raja_sepatu", celana: "cl_kulit_hitam", sayap: "set_raja_sayap" }),
  penjahit: k("light", "#9a5228", { rambut: "fh_cepol_atas", pakaian: "gn_blouse_pita", celana: "rk_midi_floral" }, cewek),
  "pandai-besi": k("tan", "#5a3420", { rambut: "mh_gondrong", pakaian: "oc_koboi_rompi", item_tangan: "hh_palu", celana: "cl_jeans_hitam", sepatu: "boots" }),
  "penjaga-buku": k("light", "#4a382c", { rambut: "mh_side_part", pakaian: "o2_hoodie_hijau", aksesori: "kacamata", celana: "cl_chino_krem", item_tangan: "n5_buku_rare" }),
  "penata-rias": k("light", "#b99be6", { rambut: "hr_ktwoblock", pakaian: "o2_kaos_ungu", celana: "cl_jeans_biru" }),
  guru: k("medium", "#33261f", { rambut: "mh_side_part", pakaian: "o_jas_navy", aksesori: "kacamata", celana: "cl_kulit_hitam", item_tangan: "hh2_gulungan" }),
  "juru-masak": k("light", "#2a2a2a", { rambut: "short", pakaian: "o2_kemeja_putih", celana: "cl_kotak_merah", aksesori: "ac2_topi_koki" }),
  pendeta: k("light", "#2a2030", { rambut: "fh_hime", pakaian: "o_hakama_miko", celana: "cl_hakama_merah" }, cewek),
};
const br = await chromium.launch(), pg = await br.newPage();
await pg.goto(B + "bio.html");
for (const [nama, kar] of Object.entries(NPC)) {
  const url = await pg.evaluate(async ([B, kar]) => {
    const { potretDepan } = await import(B + "js/sprite-3d.js"), a = await potretDepan(kar, 1.4);
    const x = a.getContext("2d"), d = x.getImageData(0, 0, a.width, a.height).data;
    let [x0, y0, x1, y1] = [a.width, a.height, 0, 0];
    for (let i = 3; i < d.length; i += 4) if (d[i] > 12) { const p = (i - 3) / 4, u = p % a.width, v = p / a.width | 0; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); }
    const c = document.createElement("canvas"); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; c.getContext("2d").drawImage(a, -x0, -y0);
    return c.toDataURL("image/webp", .9);
  }, [B, kar]);
  fs.writeFileSync(`${keluar}/npc3d-${nama}.webp`, Buffer.from(url.split(",")[1], "base64")); console.log(nama);
}
await br.close();
