/* Musik latar Kerajaan Shirose — dibuat langsung oleh kode (Web Audio), tanpa file audio.
 * 5 gaya santai untuk lobi/peta (bisa dipilih pemain) + 1 gaya tegang tempo cepat khusus duel/bos (tidak bisa diganti).
 * Autoplay diblokir browser sampai ada ketukan pertama, jadi musik menunggu gestur lalu mulai sendiri. */
const KUNCI = "shirose-musik";
export const GAYA = [
  { id: "seruling", nama: "Seruling Sakura", ket: "Seruling pelan, damai" },
  { id: "koto", nama: "Koto Senja", ket: "Petikan koto yang mengalir" },
  { id: "hujan", nama: "Hujan di Kedai Teh", ket: "Hujan lembut dan lonceng" },
  { id: "zen", nama: "Taman Zen", ket: "Hening, lonceng mangkuk" },
  { id: "matsuri", nama: "Festival Senja", ket: "Shamisen ringan, riang" },
];
const PRIORITAS = { yo: [0, 2, 5, 7, 9], miyako: [0, 1, 5, 7, 8] };
const baca = () => { try { return { aktif: true, vol: 0.5, gaya: "seruling", ...JSON.parse(localStorage.getItem(KUNCI) || "{}") }; } catch (e) { return { aktif: true, vol: 0.5, gaya: "seruling" }; } };
let P = baca(), ctx = null, master = null, mode = null, timer = null, nextT = 0, bar = 0, noiseBuf = null, sumber = [];
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(P)); } catch (e) {} };
const frek = (m) => 440 * Math.pow(2, (m - 69) / 12);
const nada = (root, skala, d) => { const n = skala.length, o = Math.floor(d / n); return root + skala[((d % n) + n) % n] + 12 * o; };
const acak = (a) => a[Math.floor(Math.random() * a.length)];

function siap() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = 0;
  const rev = ctx.createConvolver(), ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);   // impuls gema aula kayu: derau yang meluruh
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let k = 0; k < d.length; k++) d[k] = (Math.random() * 2 - 1) * Math.pow(1 - k / d.length, 2.6); }
  rev.buffer = ir; const tunda = rev; const wet = ctx.createGain(); wet.gain.value = 0.55; rev.connect(wet); wet.connect(master);
  const kom = ctx.createDynamicsCompressor(); master.connect(kom); kom.connect(ctx.destination);
  ctx.fx = tunda; ctx.dry = master;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
function keluar(g, kirim = 0.5) { g.connect(master); if (kirim) { const s = ctx.createGain(); s.gain.value = kirim; g.connect(s); s.connect(ctx.fx); } }
function osc(tipe, f, t, dur, vol, { a = 0.01, r = 0.2, lp = 0, vib = 0, kirim = 0.5, geser = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipe; o.frequency.setValueAtTime(f, t);
  if (geser) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * geser), t + dur);
  let ujung = o; if (lp) { const b = ctx.createBiquadFilter(); b.type = "lowpass"; b.frequency.value = lp; o.connect(b); ujung = b; }
  if (vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.2; lg.gain.value = f * 0.006; l.connect(lg); lg.connect(o.frequency); l.start(t + 0.25); l.stop(t + dur + r); }
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, t + Math.max(a, dur - 0.02)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
  ujung.connect(g); keluar(g, kirim); o.start(t); o.stop(t + dur + r + 0.05);
}
function derau(t, dur, vol, hz, tipe = "bandpass", q = 1) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; b.type = tipe; b.frequency.value = hz; b.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); keluar(g, 0.15); s.start(t); s.stop(t + dur + 0.05);
}
/* Shakuhachi/seruling: gelombang berharmonik, geseran nada awal, getaran lambat yang menyusul, dan desah napas */
const seruling = (t, m, dur, v = 0.16) => {
  const f = frek(m), o = ctx.createOscillator(), g = ctx.createGain();
  if (!ctx.wf) ctx.wf = ctx.createPeriodicWave(new Float32Array(6), Float32Array.of(0, 1, 0.22, 0.1, 0.04, 0.02));
  o.setPeriodicWave(ctx.wf); o.frequency.setValueAtTime(f * 0.972, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.1);
  const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 5.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f * 0.007, t + dur * 0.7); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.11); g.gain.linearRampToValueAtTime(v * 0.78, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.45);
  o.connect(g); keluar(g, 0.8); o.start(t); o.stop(t + dur + 0.5);
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), n = ctx.createGain(); s.buffer = noiseBuf; b.type = "bandpass"; b.frequency.value = f * 2.1; b.Q.value = 1.4;
  n.gain.setValueAtTime(0.0001, t); n.gain.linearRampToValueAtTime(v * 0.5, t + 0.07); n.gain.exponentialRampToValueAtTime(v * 0.13, t + 0.4); n.gain.setValueAtTime(v * 0.13, t + dur * 0.8); n.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.4);
  s.connect(b); b.connect(n); keluar(n, 0.5); s.start(t); s.stop(t + dur + 0.5);
};
/* Dawai petik (koto / shamisen): model Karplus-Strong — senar benar-benar "bergetar", bukan gelombang polos */
const _ks = new Map();
function ksBuf(f, dur, cerah) {
  const key = Math.round(f * 10) + (cerah ? "c" : "k"); if (_ks.has(key)) return _ks.get(key);
  const sr = ctx.sampleRate, n = Math.floor(sr * dur), N = Math.max(2, Math.round(sr / f)), buf = ctx.createBuffer(1, n, sr), d = buf.getChannelData(0), r = new Float32Array(N);
  for (let i = 0; i < N; i++) r[i] = Math.random() * 2 - 1;
  if (!cerah) for (let k = 0; k < 3; k++) for (let i = 1; i < N; i++) r[i] = (r[i] + r[i - 1]) / 2;   // koto: pukulan lunak
  let mx = 0; for (let i = 0; i < N; i++) mx = Math.max(mx, Math.abs(r[i])); for (let i = 0; i < N; i++) r[i] /= mx || 1;
  const redam = cerah ? 0.9935 : 0.9975; let p = 0;
  for (let i = 0; i < n; i++) { const q = (p + 1) % N; d[i] = r[p]; r[p] = redam * 0.5 * (r[p] + r[q]); p = q; }
  for (let i = 0; i < 1500 && i < n; i++) d[n - 1 - i] *= i / 1500;
  _ks.set(key, buf); return buf;
}
const pluck = (t, m, dur = 1.2, v = 0.2, cerah = false) => {
  const f = frek(m), N = Math.max(2, Math.round(ctx.sampleRate / f)), s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = ksBuf(f, Math.min(3.2, dur + 0.9), cerah); s.playbackRate.value = (ctx.sampleRate / N) / f;
  g.gain.setValueAtTime(v * 1.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.7); s.connect(g); keluar(g, 0.55); s.start(t); s.stop(t + dur + 0.8);
};
const petik = (t, m, dur = 0.5, v = 0.14) => pluck(t, m, dur, v, false);
const shami = (t, m, dur = 0.3, v = 0.14) => pluck(t, m, dur, v, true);
/* lonceng mangkuk / kane: sebagian nada tak-harmonik dengan getaran lambat */
const lonceng = (t, m, v = 0.07) => { const f = frek(m); [[1, 1, 3], [2.0, 0.5, 2.2], [2.76, 0.33, 1.6], [5.4, 0.15, 0.9]].forEach(([r, a, d]) => osc("sine", f * r * (1 + (Math.random() - 0.5) * 0.002), t, 0.03, v * a, { a: 0.002, r: d, kirim: 0.9 })); };
const pad = (t, ms, dur, v = 0.05) => ms.forEach(m => osc("sine", frek(m), t, dur, v, { a: dur * 0.45, r: dur * 0.4, kirim: 0.7 }));
const taiko = (t, v = 0.5, f = 95) => { osc("sine", f * 1.6, t, 0.02, v, { a: 0.002, r: 0.5, geser: 0.4, kirim: 0.35 }); osc("triangle", f * 0.8, t, 0.02, v * 0.5, { a: 0.002, r: 0.32, geser: 0.5, kirim: 0.2 }); derau(t, 0.07, v * 0.5, 260, "bandpass", 0.8); };
const hujan = () => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = "lowpass"; b.frequency.value = 3200; g.gain.value = 0.05; s.connect(b); b.connect(g); g.connect(master); s.start(); sumber.push(s); };

/* satu birama per panggilan; spb = detik per ketukan */
const BIRAMA = {
  seruling(t, spb, n) { const r = 62, k = PRIORITAS.yo; pad(t, [nada(r - 12, k, 0), nada(r - 12, k, 3), nada(r, k, 1)], spb * 4);
    let d = 2 + Math.floor(Math.random() * 3); [0, 1.5, 3].forEach((pos, i) => { if (Math.random() < 0.7) { d += acak([-1, 1, 2, -2, 0]); seruling(t + pos * spb, nada(r + 12, k, Math.max(-1, Math.min(6, d))), spb * (i === 2 ? 1.5 : 1.3)); } });
    if (n % 2) lonceng(t + spb * 2, nada(r + 24, k, acak([0, 2, 4]))); },
  koto(t, spb, n) { const r = 60, k = PRIORITAS.yo; pad(t, [nada(r - 12, k, 0), nada(r - 12, k, 2)], spb * 4, 0.035); petik(t, nada(r - 12, k, acak([0, 3])), 1.2, 0.17, 900);
    let d = 3; for (let i = 0; i < 8; i++) { if (Math.random() < 0.78) { d += acak([-2, -1, 1, 1, 2, 0]); petik(t + i * spb * 0.5, nada(r, k, Math.max(-2, Math.min(7, d))), 0.8); } } },
  hujan(t, spb, n) { const r = 57, k = PRIORITAS.yo; pad(t, [nada(r, k, 0), nada(r, k, 2), nada(r + 12, k, 1)], spb * 4, 0.045);
    if (Math.random() < 0.8) lonceng(t + acak([0, 1, 2]) * spb, nada(r + 24, k, acak([0, 1, 2, 3, 4]))); if (n % 4 === 3) seruling(t + spb, nada(r + 12, k, 2), spb * 2.5, 0.1); },
  zen(t, spb, n) { const r = 55, k = PRIORITAS.yo; osc("sine", frek(r - 12), t, spb * 4, 0.1, { a: 1.5, r: 1.5, kirim: 0.5 }); osc("sine", frek(r - 5), t, spb * 4, 0.05, { a: 2, r: 1.5, kirim: 0.5 });
    if (n % 2 === 0) { lonceng(t + spb * 0.5, nada(r + 24, k, acak([0, 2, 3])), 0.09); lonceng(t + spb * 2.5, nada(r + 24, k, acak([1, 4])), 0.06); } },
  matsuri(t, spb, n) { const r = 62, k = PRIORITAS.yo; const pola = [0, 0.5, 1, 1.5, 2, 3, 3.5];   // shamisen ringan dan taiko lembut
    let d = 2; pola.forEach(p => { d += acak([-1, 1, 0, 2, -2]); shami(t + p * spb, nada(r, k, Math.max(-1, Math.min(6, d))), 0.3, 0.12); });
    taiko(t, 0.22, 80); taiko(t + spb * 2, 0.14, 80); petik(t, nada(r - 12, k, 0), 0.9, 0.15); if (n % 2) seruling(t + spb, nada(r + 12, k, acak([2, 3, 4])), spb * 2, 0.1); },
  tempur(t, spb, n) { const r = 50, ky = PRIORITAS.miyako, s16 = spb / 4;   // gelap, cepat: taiko, shamisen rendah, seruling tajam
    for (let q = 0; q < 4; q++) taiko(t + q * spb, q % 2 ? 0.5 : 0.8, q % 2 ? 90 : 70);
    for (let q = 0; q < 16; q++) if (q % 4 !== 1) shami(t + q * s16, nada(r - 12, ky, q % 8 === 6 ? 2 : 0), 0.14, q % 4 === 0 ? 0.2 : 0.12);
    derau(t + spb, 0.14, 0.16, 1800); derau(t + spb * 3, 0.14, 0.16, 1800);
    let d = 4 + (n % 4); for (let q = 0; q < 8; q++) { d += acak([-2, -1, 1, 2, 3]); shami(t + q * spb * 0.5, nada(r + 12, ky, Math.max(0, Math.min(9, d))), 0.2, 0.11); }
    if (n % 2 === 0) seruling(t, nada(r + 24, ky, acak([0, 1, 2])), spb * 1.6, 0.13);
    if (n % 4 === 0) { pad(t, [nada(r, ky, 0), nada(r, ky, 1), nada(r + 12, ky, 2)], spb * 16, 0.04); lonceng(t, nada(r + 12, ky, 0), 0.12); }
    if (n % 4 === 3) for (let q = 0; q < 8; q++) taiko(t + spb * 3 + q * spb * 0.125, 0.25 + q * 0.06, 110); }
};
const BPM = { seruling: 60, koto: 78, hujan: 54, zen: 46, matsuri: 96, tempur: 164 };

function tick() {
  if (!ctx || !mode) return;
  const id = mode === "tempur" || mode === "laut" ? mode : P.gaya, spb = 60 / BPM[id];
  while (nextT < ctx.currentTime + 0.4) { try { BIRAMA[id](nextT, spb, bar++); } catch (e) { console.warn("musik", id, e); } nextT += spb * 4; }
}
function jalan(m) {
  const c = siap(); if (!c) return;
  if (mode === m && timer) return;
  berhenti(true); mode = m; bar = 0;
  const lanjut = () => { if (mode !== m || timer) return; nextT = ctx.currentTime + 0.15; if (m === "lobi" && P.gaya === "hujan") hujan(); master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(P.aktif ? P.vol : 0, ctx.currentTime + 1.2); timer = setInterval(tick, 120); tick(); };
  if (ctx.state === "running") lanjut(); else { ctx.resume().then(lanjut).catch(() => {}); }
}
export function berhenti(cepat) {
  clearInterval(timer); timer = null; if (!cepat) mode = null;
  sumber.forEach(s => { try { s.stop(); } catch (e) {} }); sumber = [];
  if (ctx && master) { master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime); master.gain.linearRampToValueAtTime(0, ctx.currentTime + (cepat ? 0.05 : 0.6)); }
}
const buka = () => { if (mode && ctx && ctx.state !== "running") ctx.resume().then(() => { if (mode) { const m = mode; mode = null; jalan(m); } }).catch(() => {}); };
if (typeof window !== "undefined") ["pointerdown", "keydown", "touchend"].forEach(e => window.addEventListener(e, buka, { passive: true }));
export const lobi = () => { mode = "lobi"; jalan("lobi"); };
export const tempur = () => jalan("tempur");
export const Musik = {
  lobi, tempur, berhenti, gaya: () => P.gaya, aktif: () => P.aktif, vol: () => P.vol,
  setGaya(id) { if (!BIRAMA[id] || id === "tempur") return; P.gaya = id; simpan(); if (mode === "lobi") { mode = null; jalan("lobi"); } },
  setAktif(b) { P.aktif = !!b; simpan(); if (master) master.gain.linearRampToValueAtTime(P.aktif ? P.vol : 0, ctx.currentTime + 0.3); },
  setVol(v) { P.vol = Math.max(0, Math.min(1, v)); simpan(); if (master && P.aktif) master.gain.linearRampToValueAtTime(P.vol, ctx.currentTime + 0.1); },
};
if (typeof window !== "undefined") window.Musik = Musik;
// pindah ke halaman selain Dunia/duel → musik berhenti
if (typeof window !== "undefined") window.addEventListener("hashchange", () => { if (!/^#(dunia|duel)/.test(location.hash)) berhenti(); });

/* ---------- suasana laut (pelabuhan & pulau): tanpa lagu, hanya ombak dan burung camar ---------- */
function ombak(t, dur, v) {
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = "lowpass"; b.frequency.setValueAtTime(380, t); b.frequency.linearRampToValueAtTime(1500, t + dur * 0.45); b.frequency.linearRampToValueAtTime(420, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + dur * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + dur); s.connect(b); b.connect(g); keluar(g, 0.1); s.start(t); s.stop(t + dur + 0.1);
}
function camar(t, v = 0.05) {
  const f0 = 1500 + Math.random() * 500, o = ctx.createOscillator(), g = ctx.createGain(); o.type = "sine";
  o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 1.6, t + 0.12); o.frequency.exponentialRampToValueAtTime(f0 * 0.8, t + 0.5);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.06); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); o.connect(g); keluar(g, 0.5); o.start(t); o.stop(t + 0.6);
}
function kicau(t, v = 0.03) { const f = 2600 + Math.random() * 1400; for (let i = 0; i < 3; i++) osc("sine", f * (1 + i * 0.12), t + i * 0.09, 0.04, v, { a: 0.005, r: 0.05, kirim: 0.4 }); }
BIRAMA.laut = (t, spb, n) => { ombak(t, spb * 4.5, 0.13); if (n % 2) ombak(t + spb * 2, spb * 3.5, 0.08); if (Math.random() < 0.45) { camar(t + Math.random() * spb * 3); if (Math.random() < 0.4) camar(t + spb * 3 + Math.random()); } if (Math.random() < 0.7) kicau(t + Math.random() * spb * 4); };
BPM.laut = 60;
export const laut = () => { mode = "laut"; jalan("laut"); };
Musik.laut = laut;

/* ---------- efek suara (SFX) ---------- */
function bisaSfx() { return ctx && ctx.state === "running" && P.aktif; }
let tLangkah = 0;
Musik.langkah = (pasir) => {
  if (!bisaSfx()) return; const t = ctx.currentTime; if (t - tLangkah < 0.28) return; tLangkah = t;
  derau(t, 0.06, 0.09 * P.vol * 2, pasir ? 1400 : 700, "bandpass", 1.5);
};
/* tipe: tebas | hantam | tusuk | sihir | tembak | kosong; tier 0 (biasa) – 5 (mitos): makin mahal, makin berlapis */
Musik.serang = (tipe = "kosong", tier = 0) => {
  if (!ctx || ctx.state !== "running" || !P.aktif) return; const t = ctx.currentTime + 0.02, v = 0.9;
  if (tipe === "tebas" || tipe === "tusuk") { derau(t, 0.18, 0.28 * v, 3200 + tier * 500, "highpass"); osc("sawtooth", 900 + tier * 120, t, 0.05, 0.05 * v, { a: 0.002, r: 0.12, geser: 2.2, lp: 4000, kirim: 0.3 }); }
  else if (tipe === "hantam") { taiko(t, 0.7 * v, 70); derau(t, 0.3, 0.3 * v, 400, "lowpass"); }
  else if (tipe === "sihir") { [0, 4, 7, 12].forEach((s, i) => osc("sine", frek(72 + s + tier), t + i * 0.05, 0.08, 0.08 * v, { a: 0.005, r: 0.5, kirim: 0.8 })); derau(t, 0.4, 0.06 * v, 5000, "highpass"); }
  else if (tipe === "tembak") { derau(t, 0.12, 0.22 * v, 2400, "bandpass", 2); osc("triangle", 1400, t, 0.04, 0.05 * v, { a: 0.002, r: 0.1, geser: 0.4, kirim: 0.2 }); }
  else { derau(t, 0.1, 0.3 * v, 900, "lowpass"); taiko(t, 0.3 * v, 120); }
  if (tier >= 3) osc("sine", frek(84 + tier * 2), t + 0.08, 0.1, 0.06 * v, { a: 0.003, r: 0.9, kirim: 0.8 });   // senjata mahal: dentingan berkilau
  if (tier >= 5) [0, 7, 12].forEach((s, i) => lonceng(t + 0.12 + i * 0.06, 91 + s, 0.05));
};
Musik.kena = () => { if (!bisaSfx()) return; const t = ctx.currentTime; taiko(t, 0.5, 80); derau(t, 0.15, 0.2, 1200, "bandpass"); };
