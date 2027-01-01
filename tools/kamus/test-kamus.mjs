// node tools/kamus/test-kamus.mjs — uji mesin cari terhadap data/kamus/
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { buatMesin } from "../../js/kamus-cari.js";

const dir = new URL("../../data/kamus/", import.meta.url);
const mesin = buatMesin(async (p) => p === "meta"
  ? JSON.parse(readFileSync(new URL("meta.json", dir)))
  : JSON.parse(gunzipSync(readFileSync(new URL(p + ".json.gz", dir)))));

// [kueri, tulisan yang harus ada di 5 hasil teratas salah satu kelompok]
const KASUS = [
  ["食べる", "食べる"], ["たべる", "食べる"], ["taberu", "食べる"], ["食べました", "食べる"], ["飲んで", "飲む"],
  ["行かなかった", "行く"], ["寒くない", "寒い"], ["勉強しました", "勉強"], ["掃除", "掃除"], ["介護", "介護"], ["床", "床"],
  ["水", "水"], ["コンピューター", "コンピュータ"], ["benkyou", "勉強"], ["gakkou", "学校"],
  ["sekolah", "学校"], ["makan", "食べる"], ["air", "水"], ["membersihkan", "掃除"], ["rumah sakit", "病院"],
];
let gagal = 0;
for (const [q, harap] of KASUS) {
  const grup = await mesin.cari(q);
  const ok = grup.some(g => g.hasil.slice(0, 5).some(x => x.f === harap));
  if (!ok) { gagal++; console.log("GAGAL", q, "→", grup.map(g => g.hasil.slice(0, 5).map(x => x.f).join(",")).join(" | ")); }
}
const e = await mesin.rinci((await mesin.cari("食べる"))[0].hasil[0].id);
if (!e.f.includes("食べる") || !e.s.length) { gagal++; console.log("GAGAL rincian 食べる", e); }
for (const q of ["", "  ", "zzzzqqq", "@@@", "constructor", "__proto__"]) await mesin.cari(q);
console.log(gagal ? `${gagal} gagal` : `semua ${KASUS.length + 1} kasus lolos`);
process.exit(gagal ? 1 : 0);
