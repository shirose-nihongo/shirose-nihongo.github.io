/* Daftar peta Shirose Tokyo untuk halaman depan /dunia (galeri demo) dan latar halaman login yang bergeser.
 * Gambar: assets/dunia/sendagi/<nama>-kecil.webp (pratinjau ±200 KB). Peta luar memakai versi musim dingin. */
const L = {
  halaman: "Halaman rumah", kerajaan: "Kota Sendagi", nezu: "Nezu", ochanomizu: "Ochanomizu", otemachi: "Otemachi", sekolah: "Sekolah",
  shibuya: "Shibuya", shinjuku: "Shinjuku", sudou: "Taman Sudou", ueno: "Ueno", uenoutara: "Taman Museum Ueno", yushima: "Yushima",
  akihabara: "Akihabara", ameyoko: "Ameyoko", asakusa: "Asakusa", dotonbori: "Dotonbori, Osaka", fuji: "Gunung Fuji", fushimi: "Fushimi Inari, Kyoto",
  harajuku: "Harajuku", ikebukuro: "Ikebukuro", kamakura: "Kamakura", kinkakuji: "Kinkakuji, Kyoto", miyajima: "Miyajima", nara: "Nara",
  odaiba: "Odaiba", osakajo: "Kastil Osaka", skytree: "Tokyo Skytree", tokyotower: "Tokyo Tower", tsukiji: "Tsukiji", yokohama: "Yokohama",
  taman1: "Shirose Dreamland 1", taman2: "Shirose Dreamland 2", taman3: "Shirose Dreamland 3", taman4: "Shirose Dreamland 4",
  bandara: "Bandara", haneda: "Bandara Haneda", pelabuhan: "Pelabuhan", dek: "Dek kapal", desa: "Desa",
  aula: "Aula", aulakuil: "Aula kuil", bank: "Bank", bioskop: "Bioskop", depato: "Depato", diskotik: "Diskotik", elektronik: "Toko elektronik",
  fudousan: "Kantor sewa rumah", gakuen: "Gakuen", gamecenter: "Game center", kafe: "Kafe", kamar: "Kamar sendiri", kantorpos: "Kantor pos",
  "kelas-jft": "Kelas JFT", "kelas-kaiwa": "Kelas Kaiwa", "kelas-kana": "Kelas Kana", "kelas-mensetsu": "Kelas Mensetsu",
  "kelas-n1": "Kelas N1", "kelas-n2": "Kelas N2", "kelas-n3": "Kelas N3", "kelas-n4": "Kelas N4", "kelas-n5": "Kelas N5",
  klinik: "Klinik", koban: "Koban", konbini: "Konbini", kuyaku: "Kantor kelurahan", kuyakusho: "Kuyakusho", maid: "Maid cafe", manga: "Toko manga",
  oleholeh: "Toko oleh-oleh", pachinko: "Pachinko", pemadam: "Pemadam kebakaran", ramen: "Kedai ramen", rumahsakit: "Rumah sakit",
  rumahwarga: "Rumah warga", bunga: "Toko bunga", apotek: "Apotek", roti: "Toko roti", musik: "Toko musik", izakaya: "Izakaya", karaoke: "Karaoke", kantor: "Kantor", baju: "Toko baju", perpus: "Perpustakaan", salon: "Salon", kedai: "Kedai permainan", senjata: "Dojo ujian", istana: "Istana",
  sd: "SD", sento: "Sento", sma: "SMA", smp: "SMP", stasiun: "Stasiun", supermarket: "Supermarket", sushi: "Kedai sushi", tk: "TK",
};
const KOTA = ["kerajaan", "halaman", "nezu", "yushima", "ochanomizu", "otemachi", "ueno", "uenoutara", "sudou", "sekolah", "shibuya", "shinjuku"];
const JALAN = ["akihabara", "ameyoko", "asakusa", "harajuku", "ikebukuro", "odaiba", "skytree", "tokyotower", "tsukiji", "yokohama", "kamakura",
  "fuji", "kinkakuji", "fushimi", "nara", "osakajo", "dotonbori", "miyajima", "taman1", "taman2", "taman3", "taman4", "haneda", "bandara", "pelabuhan", "dek", "desa"];
const DALAM = ["kamar", "konbini", "ramen", "sushi", "kafe", "supermarket", "depato", "elektronik", "manga", "maid", "gamecenter", "bioskop", "diskotik",
  "pachinko", "oleholeh", "sento", "bank", "kantorpos", "kuyaku", "kuyakusho", "fudousan", "klinik", "rumahsakit", "koban", "pemadam", "stasiun",
  "tk", "sd", "smp", "sma", "gakuen", "aula", "aulakuil", "kelas-kana", "kelas-n5", "kelas-n4", "kelas-n3", "kelas-n2", "kelas-n1",
  "kelas-jft", "kelas-kaiwa", "kelas-mensetsu",
  "rumahwarga", "izakaya", "karaoke", "kantor", "bunga", "roti", "musik", "apotek", "baju", "perpus", "salon", "kedai", "senjata", "istana"];
const PULAU = ["akomodasi", "angkutan", "daurulang", "hutan", "industri", "kaigo", "kayu", "kebersihan", "kereta", "konstruksi", "linen", "logistik",
  "makanan", "mobil", "perikanan", "perkapalan", "pertanian", "peternakan", "restoran"];
const DIR = "./assets/dunia/sendagi/";
const isi = (n, f) => ({ src: DIR + f + "-kecil.webp", label: L[n] || n });

export const DEMO = [
  ["Kota tempat kamu tinggal", KOTA.map(n => isi(n, n + "-dingin"))],
  ["Jalan-jalan dan wisata", JALAN.map(n => isi(n, n + "-siang"))],
  ["Di dalam gedung", DALAM.map(n => isi(n, n + "-siang"))],
  ["Pulau kerja SSW", PULAU.map(n => ({ src: DIR + "pulau-" + n + "-kecil.webp", label: "Pulau " + n.replace("daurulang", "daur ulang") }))],
];
export const SLIDE = [...DEMO[0][1], ...DEMO[1][1].slice(0, 12)];   // latar login: peta luar, bukan ruangan
