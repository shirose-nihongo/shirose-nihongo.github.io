/* =====================================================================
 * SPRITE 3D — model karakter-3d.js dipotret 8 arah x 3 langkah menjadi satu lembar kanvas, lalu dipakai Dunia
 * sebagai pengganti gambar SVG. Memotret sekali jauh lebih ringan daripada merender 20 model tiap frame di HP.
 * Gagal (tanpa WebGL, dll.) → karakter SVG biasa tetap tampil.
 * ===================================================================== */
import * as C from "./character.js?v=20261208a";
import { karakter3D, mutu, panggung, poseSelfie, putar } from "./karakter-3d.js?v=20261233c";

const LEBAR = 700, TINGGI = 660, KAKI = 60, ELEV = 24 * Math.PI / 180;   // bidang potret (satuan SVG); telapak kaki 60 di atas tepi bawah
const LANGKAH = [0, 1, -1], URUT = [1, 0, 2, 0], TEMPO = 125;
const lembar = new Map();
let P = null, sibuk = false;
const antre = [];

/* satu potret pada satu waktu, saat browser senggang; `dulu` = menyalip (dialog & duel yang sedang dilihat siswa) */
const jadwal = (kerja, dulu) => new Promise((ok, gagal) => { antre[dulu ? "unshift" : "push"]({ kerja, ok, gagal }); if (!sibuk) proses(); });
async function proses() {
  sibuk = true;
  while (antre.length) {
    const t = antre.shift();
    await new Promise(ok => (window.requestIdleCallback || setTimeout)(ok, { timeout: 400 }));
    try { t.ok(await t.kerja()); } catch (e) { t.gagal(e); }
  }
  sibuk = false;
}

/* kaki diayun dari pinggul, tangan berlawanan dari bahu */
function ayun(grup, s) {
  for (const m of grup.children) {
    if (m.name !== "kaki" && m.name !== "tangan") continue;
    const p = m.geometry.attributes.position, a = m.userData.asal ||= p.array.slice();
    for (let i = 0; i < a.length; i += 3) {
      const x = a[i], y = a[i + 1], sisi = Math.max(-1, Math.min(1, x / 10));
      if (m.name === "kaki") { const t = Math.max(0, 125 - y); p.array[i + 2] = a[i + 2] + s * sisi * t * .5; p.array[i + 1] = y + Math.max(0, s * sisi) * t * .1; }
      else if (Math.abs(x) > 45) p.array[i + 2] = a[i + 2] - s * sisi * Math.max(0, 215 - y) * .38;
    }
    p.needsUpdate = true;
  }
}

function buang(grup) { grup.traverse(m => { if (m.isMesh) { m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose(); } }); }

async function potret(kar, px, satu, pose) {   // satu = hanya arah itu (foto selfie beresolusi tinggi); pose = sisi tangan pemegang HP
  const w = Math.round(LEBAR * px), h = Math.round(TINGGI * px);
  P ||= panggung(w, h);
  const e = pose ? .1 : ELEV, c = (TINGGI / 2 - KAKI) / Math.cos(e);   // selfie setinggi mata, sama dengan latarnya
  P.kam.position.set(0, c + 2400 * Math.sin(e), 2400 * Math.cos(e)); P.kam.lookAt(0, c, 0);
  P.r.setSize(w, h, false);
  Object.assign(P.kam, { left: -LEBAR / 2, right: LEBAR / 2, top: TINGGI / 2, bottom: -TINGGI / 2 }); P.kam.updateProjectionMatrix();
  mutu(px < .4);
  const g = await karakter3D(C, pose ? { ...kar.equipped, item_tangan: "none" } : kar.equipped || {}, kar.skinTone || "light", { selfie: !!pose, hairColor: kar.hairColor, body: kar.body, bentuk: kar.bentuk });
  const k = document.createElement("canvas"); k.width = satu == null ? w * 8 : w; k.height = satu == null ? h * LANGKAH.length : h;
  const x = k.getContext("2d");
  P.s.add(g);
  try {
    if (pose) poseSelfie(g, pose, (C.SKIN_TONES[kar.skinTone] || C.SKIN_TONES.light).skin);
    if (satu != null) { putar(g, satu * Math.PI / 4); P.r.render(P.s, P.kam); x.drawImage(P.r.domElement, 0, 0); }
    else LANGKAH.forEach((s, j) => { ayun(g, s); for (let i = 0; i < 8; i++) { putar(g, i * Math.PI / 4); P.r.render(P.s, P.kam); x.drawImage(P.r.domElement, i * w, j * h); } });
  } finally { P.s.remove(g); buang(g); }
  return { k, w, h };
}

/* NPC wajahnya tetap: lembarnya sudah dipotret di tools/dunia-kyoto/lembar-npc.mjs, HP tinggal membuka gambarnya */
async function buka(id, px) {
  const w = Math.round(LEBAR * px), h = Math.round(TINGGI * px), r = await fetch(`./assets/dunia/npc-lembar/${id}.webp?v=20261228a`);
  if (!r.ok) throw new Error("lembar " + id + " " + r.status);
  return { k: await createImageBitmap(await r.blob(), { resizeWidth: w * 8, resizeHeight: h * LANGKAH.length, resizeQuality: "high" }), w, h };   // dibuka di luar thread utama: jalan tidak tersendat
}

/* lembar karakter siswa disimpan di perangkat: memotretnya hanya sekali per baju. Service worker membuang simpanan ini tiap rilis baru, jadi gambar lama tidak tertinggal. */
async function dariSimpanan(kunci, px, buat) {
  const u = "./potret/" + encodeURIComponent(kunci), c = await window.caches?.open("shirose-potret").catch(() => null), w = Math.round(LEBAR * px), h = Math.round(TINGGI * px);
  const r = await c?.match(u).catch(() => null);
  if (r) try { return { k: await createImageBitmap(await r.blob()), w, h }; } catch (e) {}
  const jadi = await buat();
  if (c) jadi.k.toBlob(async b => { try { const lama = await c.keys(); if (lama.length > 7) await c.delete(lama[0]); if (b) await c.put(u, new Response(b)); } catch (e) {} }, "image/webp", .92);   // penyimpanan penuh: cukup dipotret lagi lain kali
  return jadi;
}

export function ambil(kar, px, dulu, id) {
  const kunci = id ? id + px : JSON.stringify([px, kar.equipped, kar.skinTone, kar.hairColor, kar.body, kar.bentuk]);
  if (!lembar.has(kunci)) {
    if (lembar.size > 40) lembar.delete(lembar.keys().next().value);
    const p = jadwal(() => id ? buka(id, px).catch(() => potret(kar, px)) : dariSimpanan(kunci, px, () => potret(kar, px)), dulu);
    p.catch(() => lembar.delete(kunci)); lembar.set(kunci, p);
  }
  return lembar.get(kunci);
}

export const potretSatu = (kar, px, arah = 0, pose) => jadwal(() => potret(kar, px, arah, pose), true).then(f => f.k);

/** Satu potret 3D (arah 0 = depan) sebagai kanvas. */
export async function potretDepan(kar, px = .62, arah = 0, id) {
  const { k, w, h } = await ambil(kar, px, true, id), c = document.createElement("canvas");
  c.width = w; c.height = h; c.className = "dn-3d"; c.getContext("2d").drawImage(k, arah * w, 0, w, h, 0, 0, w, h);
  return c;
}

/** Ganti gambar SVG di `me` (.dn-me/.dn-ni) dengan sprite 3D. Dikerjakan berurutan saat browser senggang. */
export function pasang3D(me, kar, px = .48, id) {
  const av = me?.querySelector(".dn-av"); if (!av) return Promise.resolve();
  return ambil(kar, px, false, id).then(({ k, w, h }) => {
    if (!me.isConnected) return;
    const c = document.createElement("canvas"), x = c.getContext("2d"); c.width = w; c.height = h; c.className = "dn-3d";
    let akhir = "", henti = 0;
    const gambar = (arah, j) => { const s = arah + "/" + j; if (s === akhir) return; akhir = s; x.clearRect(0, 0, w, h); x.drawImage(k, arah * w, j * h, w, h, 0, 0, w, h); };
    av.querySelector(".dn-3d")?.remove(); av.append(c); me.classList.add("s3d"); me.classList.remove("flip");
    gambar(me.__hadap ?? 0, 0);
    me.__lembar = { k, w, h };   // dipakai kartu profil
    me.__sprite = (arah, kini, jalan) => {
      gambar(arah, jalan ? URUT[Math.floor(kini / TEMPO) % 4] : 0);
      clearTimeout(henti); if (jalan) henti = setTimeout(() => gambar(me.__hadap ?? 0, 0), 160);
    };
  }).catch(e => console.warn("sprite 3D gagal, pakai gambar 2D:", e?.message || e));
}
