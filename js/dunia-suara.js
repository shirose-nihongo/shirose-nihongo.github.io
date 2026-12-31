/* DUNIA — suara karakter (rekaman di assets/dunia/suara/<id>.mp3, daftar teksnya di dunia-kalimat.js). Klip diunduh saat dibutuhkan saja; musik otomatis mengecil selama suara diputar (musik.js). */
import { NPC, lawanNpc } from "./dunia-npc.js?v=20261240a";
const K = "shirose-dunia-suara", CEWEK = new Set(["penjahit", "penjaga-buku", "penata-rias", "pendeta"]);
const TEKS = {};   // id klip -> kalimatnya: tempat baru yang belum direkam dibacakan suara bawaan perangkat
export const kunci = (s) => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt(0)) >>> 0; const id = h.toString(36); TEKS[id] = s; return id; };
export const aktif = () => localStorage.getItem(K) !== "0";
export const setAktif = (b) => { localStorage.setItem(K, b ? "1" : "0"); if (!b) alat?.pause(); };
/** "c" = suara cowok, "w" = suara cewek; id kosong = pemain */
/** akhiran klip kalimat suasana: "w" cewek, "c" cowok muda, "c2" dewasa, "c3" kakek (rekaman: tools/dunia-kyoto/cakap.py) */
const DEWASA = /^(raja|pandai-besi|gen|takumi|haruto|daehyun|ryu|kazuki|tsubasa)$/, TUA = /^(haru|lapakbuku|guru)$/;
export const klipNpc = (id) => suaraNpc(id) === "w" ? "w" : DEWASA.test(id) ? "c2" : TUA.test(id) ? "c3" : "c";
export const suaraNpc = (id) => (id === "kaede" || CEWEK.has(id) || (NPC[id] && lawanNpc(id).kar?.body === "female") ? "w" : "c");

let alat = null;   // satu elemen untuk semua klip: iPhone hanya mengizinkan elemen yang sudah pernah diputar lewat sentuhan
export function putar(id, teks = TEKS[id], lalu = null) {   // teks = yang dibacakan suara perangkat bila klipnya tidak ada; lalu = dijalankan sesudah klip selesai
  if (!aktif()) return;
  if (teks) TEKS[id] = teks;
  alat ||= new Audio(); alat.onerror = () => { if (teks) window.speakJP?.(teks); lalu && setTimeout(lalu, 1500); }; alat.onended = lalu; alat.src = `./assets/dunia/suara/${id}.mp3?v=2`;
  alat.play()?.catch(() => {});   // gagal unduh / diblokir browser: permainan jalan terus tanpa suara
}
/** beberapa klip berurutan: pertanyaan lalu jawabannya */
export const putarUrut = (id, teks = []) => { if (id.length) putar(id[0], teks[0], id[1] ? () => putarUrut(id.slice(1), teks.slice(1)) : null); };
export const ucap = (id, s) => putar("u-" + id + (s ? "-" + s : ""));
export const salam = (jam = new Date().getHours()) => (jam >= 4 && jam < 11 ? "ohayou" : jam < 18 && jam >= 11 ? "konnichiwa" : "konbanwa");

const BUS = ["kerajaan", "ueno", "sekolah", "tokyotower", "haneda", "shibuya", "shinjuku", "akihabara", "asakusa", "pelabuhan"], TOKO = { konbini: ["irasshaimase", "w", "arigatou"], kafe: ["osukina", "", "arigatou"], klinik: ["douzo", "", "odaiji"], ...Object.fromEntries(["ramen", "gamecenter", "elektronik", "manga", "maid", "depato", "bioskop", "oleholeh"].map(k => [k, ["irasshaimase", "w", "arigatou"]])) };
/* tujuan baru yang pengumuman 次は-nya direkam dengan ElevenLabs (assets/dunia/suara/u-bus-<id>-c|w.mp3); hanya diputar saat naik dari peta rute */
const NAIK = ["nezu", "yushima", "ochanomizu", "otemachi", "sudou", "uenokoen", "skytree", "taman1", "tsukiji", "odaiba", "yokohama", "kamakura", "ameyoko", "ikebukuro", "harajuku", "fuji", "fushimi", "kinkakuji", "nara", "dotonbori", "osakajo", "miyajima"];
let giliran = Math.random() < .5;   // penyiar bus bergantian cowok & cewek
/** ucapan saat pindah tempat: [id, suara] atau null. s = suara pemain */
export function pindah(ke, dari, s, naik = false) {
  if (!dari) return null;
  if ((naik && (BUS.includes(ke) || NAIK.includes(ke))) || (BUS.includes(ke) && BUS.includes(dari))) return ["bus-" + ke, (giliran = !giliran) ? "c" : "w"];
  if (TOKO[ke]) return TOKO[ke];
  if (TOKO[dari]) return [TOKO[dari][2]];
  if (dari === "halaman" && ke === "kamar") return ["tadaima", s];
  if (dari === "kamar" && ke === "halaman") return ["ittekimasu", s];
  if (dari === "aula" && ke.startsWith("kelas-")) return ["shitsurei", s];
  if (dari === "pelabuhan" && ke.startsWith("pulau")) return ["shukkou"];
  return null;
}
