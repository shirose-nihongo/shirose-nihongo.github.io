/* =====================================================================
 * MESIN CARI KAMUS — buatan sendiri, jalan di browser, tanpa server.
 * Data: data/kamus/ (dibuat tools/kamus/bangun.py dari Jitendex JP-ID)
 * Bisa dicari: kanji, kana, romaji, bentuk berubah (食べました → 食べる),
 * dan arti bahasa Indonesia.
 * ===================================================================== */
export const hira = (s) => String(s).normalize("NFKC").toLowerCase().replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const JEPANG = /[\u3040-\u30ff\u3400-\u9fff\uff66-\uff9f々〆ヶ]/;

// harus sama dengan bucket() di tools/kamus/bangun.py
export function bucket(s, n, k = 2) {
  let h = 0;
  for (const c of Array.from(s).slice(0, k)) h = (Math.imul(h, 31) + c.codePointAt(0)) >>> 0;
  return h % n;
}

/* ---------- romaji → hiragana ---------- */
const ROMA = {};
{
  const baris = (k, h) => h.split(" ").forEach((x, i) => { if (x !== "-") ROMA[k + "aiueo"[i]] = x; });
  baris("", "あ い う え お");
  [["k","か き く け こ"],["s","さ し す せ そ"],["t","た ち つ て と"],["n","な に ぬ ね の"],["h","は ひ ふ へ ほ"],["m","ま み む め も"],
   ["y","や - ゆ - よ"],["r","ら り る れ ろ"],["w","わ - - - を"],["g","が ぎ ぐ げ ご"],["z","ざ じ ず ぜ ぞ"],["d","だ ぢ づ で ど"],
   ["b","ば び ぶ べ ぼ"],["p","ぱ ぴ ぷ ぺ ぽ"]].forEach(([k, h]) => baris(k, h));
  const yoon = { ky:"き", sy:"し", sh:"し", ty:"ち", ch:"ち", ny:"に", hy:"ひ", my:"み", ry:"り", gy:"ぎ", jy:"じ", j:"じ", zy:"じ", by:"び", py:"ぴ" };
  for (const [k, h] of Object.entries(yoon)) { ROMA[k + "a"] = h + "ゃ"; ROMA[k + "u"] = h + "ゅ"; ROMA[k + "o"] = h + "ょ"; }
  Object.assign(ROMA, { shi:"し", chi:"ち", tsu:"つ", fu:"ふ", ji:"じ", she:"しぇ", che:"ちぇ", je:"じぇ", fa:"ふぁ", fi:"ふぃ", fe:"ふぇ", fo:"ふぉ", "-":"ー" });
}
export function romaKeKana(q) {
  let s = q.toLowerCase(), out = "";
  while (s) {
    if (/^([bcdfghjkmpqrstvwz])\1/.test(s) || s.startsWith("tch")) { out += "っ"; s = s.slice(1); continue; }
    if (/^n(?![aiueoy])/.test(s) || s.startsWith("n'")) { out += "ん"; s = s.slice(s[1] === "'" ? 2 : 1); continue; }
    const k = [3, 2, 1].map(n => s.slice(0, n)).find(x => ROMA[x]);
    if (!k) return null;
    out += ROMA[k]; s = s.slice(k.length);
  }
  return out;
}

/* ---------- bentuk berubah → bentuk kamus ---------- */
const BARIS_I = "いきぎしちにびみり", BARIS_A = "わかがさたなばまら", BARIS_E = "えけげせてねべめれ", BARIS_U = "うくぐすつぬぶむる";
const ubah = (c, dari) => BARIS_U[dari.indexOf(c)];
function satuLangkah(w) {
  const out = [];
  const akhir = (suf, ...ganti) => { if (w.length > suf.length && w.endsWith(suf)) ganti.forEach(g => out.push(w.slice(0, -suf.length) + g)); };
  // bentuk -ます
  for (const suf of ["ませんでした", "ましょう", "ました", "ません", "ます", "たい", "ながら"]) {
    if (w.length > suf.length && w.endsWith(suf)) {
      const stem = w.slice(0, -suf.length), c = stem.slice(-1);
      out.push(stem + "る");
      if (BARIS_I.includes(c)) out.push(stem.slice(0, -1) + ubah(c, BARIS_I));
      if (stem.endsWith("し")) out.push(stem.slice(0, -1) + "する");
      if (stem === "き") out.push("くる");
      if (stem.endsWith("来")) out.push(stem + "る");
    }
  }
  // -て / -た
  for (const [a, b] of [["て", "で"], ["た", "だ"]]) {
    akhir("っ" + a, "う", "つ", "る"); akhir("い" + a, "く"); akhir("い" + b, "ぐ"); akhir("し" + a, "す", "する");
    akhir("ん" + b, "ぬ", "ぶ", "む"); akhir(a, "る"); akhir("行っ" + a, "行く"); akhir("いっ" + a, "いく");
  }
  akhir("きて", "くる"); akhir("きた", "くる"); akhir("こない", "くる");
  akhir("ている", "て"); akhir("ていた", "て"); akhir("ています", "て"); akhir("てる", "て"); akhir("でいる", "で"); akhir("ください", "");
  // -ない, pasif, kausatif, potensial
  for (const suf of ["なかった", "ない", "ないで", "なくて", "れる", "せる"]) {
    if (w.length > suf.length && w.endsWith(suf)) {
      const stem = w.slice(0, -suf.length), c = stem.slice(-1);
      if (BARIS_A.includes(c)) out.push(stem.slice(0, -1) + ubah(c, BARIS_A));
      if (!/れる|せる/.test(suf)) out.push(stem + "る");
      if (stem === "し") out.push("する");
    }
  }
  akhir("られる", "る"); akhir("される", "する"); akhir("させる", "する"); akhir("できる", "する"); akhir("しない", "する");
  if (w.endsWith("る")) { const c = w.slice(-2, -1); if (BARIS_E.includes(c) && w.length > 2) out.push(w.slice(0, -2) + ubah(c, BARIS_E)); }
  // kata sifat -い
  akhir("かったです", "い"); akhir("かった", "い"); akhir("くない", "い"); akhir("くなかった", "い"); akhir("くて", "い"); akhir("く", "い"); akhir("いです", "い");
  akhir("でした", ""); akhir("です", ""); akhir("する", ""); akhir("な", "");
  return out;
}
export function bentukKamus(w) {
  const lihat = new Set([w]);
  let depan = [w];
  for (let i = 0; i < 2; i++) {
    depan = depan.flatMap(satuLangkah).filter(x => x && !lihat.has(x) && (lihat.add(x), true));
  }
  lihat.delete(w);
  return [...lihat];
}

/* ---------- mesin ---------- */
export function buatMesin(ambil) {   // ambil("b/0") → Promise<isi JSON>
  const simpan = new Map();
  const muat = (p) => {
    if (!simpan.has(p)) simpan.set(p, ambil(p).catch(e => { simpan.delete(p); throw e; }));
    return simpan.get(p);
  };
  let META = null;
  const meta = async () => META || (META = await muat("meta"));
  const petaJ = async (k) => muat("j/" + bucket(k, (await meta()).nJ, 2));
  const petaI = async (k) => muat("i/" + bucket(k, (await meta()).nI, 3));
  const punya = (o, k) => Object.prototype.hasOwnProperty.call(o, k);

  async function baris(ids) {
    const per = (await meta()).perBaris;
    const shard = [...new Set(ids.map(i => Math.floor(i / per)))];
    const isi = new Map(await Promise.all(shard.map(async n => [n, await muat("b/" + n)])));
    return ids.map(id => { const [f, r, arti, umum] = isi.get(Math.floor(id / per))[id % per]; return { id, f, r, arti, umum }; });
  }

  async function cariJepang(q, batas) {
    const k = hira(q), hasil = [], sudah = new Set();
    const tambah = (ids, dari) => { for (const id of ids) if (!sudah.has(id)) { sudah.add(id); hasil.push({ id, dari }); } };
    const peta = await petaJ(k);
    if (punya(peta, k)) tambah([...peta[k]].sort((a, b) => a - b));
    for (const d of bentukKamus(k)) {
      const p = await petaJ(d);
      if (punya(p, d)) tambah(p[d], d);
    }
    if (Array.from(k).length >= 2) {   // awalan: kunci sepanjang ≥2 huruf ada di bucket yang sama
      const lebih = [];
      for (const key in peta) if (key.length > k.length && key.startsWith(k)) lebih.push(...peta[key]);
      tambah(lebih.sort((a, b) => a - b));
    }
    return hasil.slice(0, batas);
  }

  async function cariIndonesia(q, batas) {
    const s = q.toLowerCase().replace(/[^a-z' -]+/g, " ").trim().replace(/\s+/g, " ");
    if (s.length < 2) return [];
    const hasil = [], sudah = new Set();
    const tambah = (ids) => { for (const id of ids) if (!sudah.has(id)) { sudah.add(id); hasil.push({ id }); } };
    const daftar = async (w) => { const p = await petaI(w); return punya(p, w) ? p[w] : [[], []]; };
    const utuh = await daftar(s);
    tambah(utuh[0]); 
    const kata = s.split(" ");
    if (kata.length > 1) {   // semua kata harus ada
      let gabung = null;
      for (const w of kata) {
        const set = new Set((await daftar(w)).flat());
        gabung = gabung ? gabung.filter(i => set.has(i)) : [...set];
      }
      tambah(gabung.sort((a, b) => a - b));
    } else {
      tambah(utuh[1]);
      if (s.length >= 3 && hasil.length < batas) {   // awalan kata: "bersih" → "bersihkan"
        const p = await petaI(s), lebih = [];
        for (const key in p) if (key !== s && key.startsWith(s) && !key.includes(" ")) lebih.push(...p[key][0]);
        tambah(lebih.sort((a, b) => a - b));
      }
    }
    return hasil.slice(0, batas);
  }

  return {
    meta,
    /** → [{judul, hasil:[{id,f,r,arti,umum,dari?}]}] */
    async cari(q, batas = 30) {
      q = String(q || "").normalize("NFKC").trim().replace(/^[〜~]+|[〜~。、！？!?.]+$/g, "");
      if (!q) return [];
      const lengkapi = async (judul, list) => {
        if (!list.length) return null;
        const b = await baris(list.map(x => x.id));
        return { judul, hasil: b.map((x, i) => ({ ...x, dari: list[i].dari })) };
      };
      if (JEPANG.test(q)) return [await lengkapi("Kata Jepang", await cariJepang(q, batas))].filter(Boolean);
      const kana = /^[a-z'-]+$/i.test(q) && q.length >= 2 ? romaKeKana(q) : null;
      const [ind, rom] = await Promise.all([cariIndonesia(q, batas), kana ? cariJepang(kana, batas) : []]);
      return (await Promise.all([lengkapi("Arti Indonesia", ind), lengkapi("Bacaan romaji: " + kana, rom)])).filter(Boolean);
    },
    async rinci(id) {
      const per = (await meta()).perRinci;
      return (await muat("d/" + Math.floor(id / per)))[id % per];
    },
  };
}
