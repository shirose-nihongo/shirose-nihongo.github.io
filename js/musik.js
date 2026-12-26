/* Musik & SFX seluruh web: lagu rekaman di assets/musik/ (dibuat dengan skill shirose-musik, sampel instrumen FluidR3 GM oleh Frank Wen, lisensi MIT).
 * Musik yang dibuat langsung oleh kode (Web Audio) di bawah ini dipakai untuk gaya pilihan pemain di Dunia, mode hemat data, dan saat lagu gagal diunduh.
 * 5 gaya santai untuk lobi/peta (bisa dipilih pemain) + 1 gaya tegang tempo cepat khusus duel/bos (tidak bisa diganti).
 * Autoplay diblokir browser sampai ada ketukan pertama, jadi musik menunggu gestur lalu mulai sendiri. */
const KUNCI = "shirose-musik";
export const GAYA = [
  { id: "otomatis", nama: "Lagu tiap tempat (otomatis)", ket: "Tiap tempat punya lagunya sendiri" },
  { id: "seruling", nama: "Seruling Sakura", ket: "Seruling pelan, damai" },
  { id: "koto", nama: "Koto Senja", ket: "Petikan koto yang mengalir" },
  { id: "hujan", nama: "Hujan di Kedai Teh", ket: "Hujan lembut dan lonceng" },
  { id: "zen", nama: "Taman Zen", ket: "Hening, lonceng mangkuk" },
  { id: "matsuri", nama: "Festival Senja", ket: "Shamisen ringan, riang" },
];
const PRIORITAS = { yo: [0, 2, 5, 7, 9], miyako: [0, 1, 5, 7, 8] };
const baca = () => { let s = {}; try { s = JSON.parse(localStorage.getItem(KUNCI) || "{}"); } catch (e) {} return { aktif: true, vol: 0.5, ...s, gaya: s.v === 2 && s.gaya ? s.gaya : "otomatis", v: 2 }; };
let P = baca(), ctx = null, master = null, mode = null, timer = null, nextT = 0, bar = 0, noiseBuf = null, sumber = [];
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(P)); } catch (e) {} };
const frek = (m) => 440 * Math.pow(2, (m - 69) / 12);
const nada = (root, skala, d) => { const n = skala.length, o = Math.floor(d / n); return root + skala[((d % n) + n) % n] + 12 * o; };
const acak = (a) => a[Math.floor(Math.random() * a.length)];

function siap() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
  ctx = new AC(); ctx.onstatechange = () => { if (ctx.state === "running") suasana(); };
  master = ctx.createGain(); master.gain.value = 0;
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

/* ---------- lagu bertema yang DIGUBAH (bukan acak): kerajaan, desa, ruanggame, maingame, tempur (bos) ----------
 * Tiap lagu = progresi akor + melodi tetap per birama (16 birama, berulang). Nama nada: C4 = do tengah, # = kres, b = mol. Durasi dalam ketukan. */
let tema = "kerajaan";
const PC = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const geser = (a) => (a === "#" ? 1 : a === "b" ? -1 : 0);
const midi = (n) => { const m = /^([A-G])([#b]?)(\d)$/.exec(n); return 12 * (+m[3] + 1) + PC[m[1]] + geser(m[2]); };
const baris = (str) => str.trim().split(/\s+/).map(x => { const [n, d] = x.split(":"); return { m: n === "r" ? null : midi(n), d: +d }; });
const akor = (n) => { const m = /^([A-G])([#b]?)(m?)$/.exec(n), r = PC[m[1]] + geser(m[2]); return { bas: 36 + r, t: (m[3] ? [0, 3, 7] : [0, 4, 7]).map(x => 60 + r + x) }; };
const lead = (inst, t, spb, M, v, rel = 0.92) => { let b = 0; M.forEach(x => { if (x.m != null) inst(t + b * spb, x.m, x.d * spb * rel, v); b += x.d; }); };
function lagu(id, bpm, ch, mel, main) {
  const C = ch.trim().split(/\s+/).map(akor), M = mel.map(baris);
  if (C.length !== M.length) throw new Error("lagu " + id + ": akor dan melodi tidak sama panjang");
  M.forEach((b, i) => { if (Math.abs(b.reduce((a, x) => a + x.d, 0) - 4) > 1e-6) throw new Error("lagu " + id + ": birama " + (i + 1) + " bukan 4 ketukan"); });
  BPM[id] = bpm; BIRAMA[id] = (t, spb, n) => { const i = n % C.length; main(t, spb, i, C[i], M[i]); };
}
const arp = (t, spb, a, pola, v) => pola.forEach((k, q) => petik(t + q * spb * 0.5, k < 3 ? a.t[k] : a.t[k - 3] + 12, 0.7, v));

/* KERAJAAN — megah tapi hangat (D mayor): seruling memimpin, koto berarpeggio, bass petik, taiko lembut */
lagu("kerajaan", 100, "D A Bm G D A G A Bm G D A Bm G A D", [
  "A4:1 D5:1 F#5:1 A5:1", "G5:1.5 F#5:.5 E5:2", "D5:1 F#5:1 B5:1 A5:1", "G5:2 F#5:1 E5:1",
  "A4:1 D5:1 F#5:1 A5:1", "C#6:1.5 B5:.5 A5:2", "B5:1 A5:1 G5:1 B5:1", "A5:2 E5:1 C#5:1",
  "D6:1.5 C#6:.5 B5:2", "B5:1.5 A5:.5 G5:2", "F#5:1 A5:1 D6:2", "C#6:1 E6:1 A5:2",
  "D6:1 B5:1 F#5:1 B5:1", "G5:1.5 A5:.5 B5:2", "A5:1 G5:1 F#5:1 E5:1", "D5:4"],
(t, spb, i, a, M) => {
  pad(t, a.t, spb * 4, 0.03); petik(t, a.bas, spb * 2, 0.17); petik(t + spb * 2, a.bas + 7, spb * 2, 0.12);
  arp(t, spb, a, [0, 1, 2, 3, 2, 1, 2, 1], 0.06);
  lead(seruling, t, spb, M, 0.13); if (i >= 8) lead(petik, t, spb, M, 0.07);
  if (i % 2 === 0) taiko(t, 0.14, 70); if (i % 8 === 0) lonceng(t, a.t[0] + 24, 0.05);
});

/* DESA — damai, pastoral (G mayor, 84 BPM): koto memimpin, seruling di nada panjang */
lagu("desa", 84, "G Em C D G Em C D C G D Em C G D G", [
  "B4:1 D5:1 G5:2", "E5:1.5 D5:.5 B4:2", "C5:1 E5:1 G5:1 E5:1", "D5:1.5 E5:.5 F#5:2",
  "G5:1 B5:1 D6:2", "B5:1.5 A5:.5 G5:2", "E5:1 G5:1 C6:1 B5:1", "A5:2 F#5:1 D5:1",
  "C6:1.5 B5:.5 G5:2", "B5:1 D6:1 B5:1 G5:1", "A5:1.5 F#5:.5 D5:2", "G5:1 B5:1 E6:2",
  "C6:1 B5:1 A5:1 G5:1", "G5:1 B5:1 D6:1 B5:1", "A5:2 F#5:1 A5:1", "G5:3 r:1"],
(t, spb, i, a, M) => {
  pad(t, a.t, spb * 4, 0.028); petik(t, a.bas + 12, spb * 2, 0.1); petik(t + spb * 2, a.bas + 19, spb * 2, 0.07);
  arp(t, spb, a, [0, 2, 1, 2, 0, 2, 1, 2], 0.045);
  lead(petik, t, spb, M, 0.14, 1.15); let b = 0; M.forEach(x => { if (x.m != null && x.d >= 2) seruling(t + b * spb, x.m, x.d * spb * 0.9, 0.08); b += x.d; });
  if (i % 4 === 0) lonceng(t, a.t[0] + 24, 0.04);
});

/* RUANG GAME — riang, melompat (C mayor, 112 BPM): shamisen, bass bergoyang, taiko ringan */
lagu("ruanggame", 112, "C G Am F C G F G Am F C G Am F G C", [
  "E5:.5 G5:.5 C6:1 G5:.5 E5:.5 G5:1", "D6:1 B5:.5 G5:.5 B5:1 D6:1", "C6:1 A5:.5 E5:.5 A5:1 C6:1", "A5:1 F5:.5 A5:.5 C6:1 A5:1",
  "E5:.5 G5:.5 C6:1 E6:1 D6:.5 C6:.5", "B5:1 D6:1 G5:1 B5:1", "A5:1 C6:1 F6:1 E6:1", "D6:2 B5:1 G5:1",
  "E6:1 D6:.5 C6:.5 A5:1 C6:1", "C6:1 A5:.5 F5:.5 A5:1 C6:1", "E6:1.5 D6:.5 C6:1 G5:1", "D6:1 B5:1 D6:2",
  "A5:.5 C6:.5 E6:1 C6:.5 A5:.5 C6:1", "A5:.5 C6:.5 F6:1 C6:1 A5:1", "B5:1 D6:1 G6:1 D6:1", "C6:3 r:1"],
(t, spb, i, a, M) => {
  lead(shami, t, spb, M, 0.19, 0.85);
  [0, 1.5, 2, 3.5].forEach(p => petik(t + p * spb, a.bas + 12, 0.35, 0.22));
  [1.5, 3.5].forEach(p => a.t.forEach(x => petik(t + p * spb, x, 0.25, 0.06)));
  taiko(t, 0.16, 85); taiko(t + spb * 2, 0.1, 85);
  for (let q = 1; q < 8; q += 2) derau(t + q * spb * 0.5, 0.03, 0.045, 7000, "highpass");
  if (i % 4 === 0) lonceng(t, a.t[0] + 24, 0.04);
});

/* MAIN GAME — fokus dan berpacu waktu (A minor, 124 BPM): bass 8-an berdenyut, melodi pendek, tik-tak hi-hat */
lagu("maingame", 124, "Am F C G Am F G E Dm G C Am Dm G E E", [
  "A4:.5 C5:.5 E5:1 C5:.5 E5:.5 A5:1", "A4:.5 C5:.5 F5:1 E5:.5 C5:.5 A4:1", "G4:.5 C5:.5 E5:1 G5:1 E5:1", "B4:1 D5:1 G5:1 D5:1",
  "A4:.5 C5:.5 E5:1 A5:1 G5:.5 E5:.5", "F5:1 E5:.5 C5:.5 A4:1 C5:1", "D5:1 G5:1 B5:1 G5:1", "B4:1 G#4:1 B4:1 E5:1",
  "D5:.5 F5:.5 A5:1 F5:.5 A5:.5 D6:1", "D5:.5 G5:.5 B5:1 G5:.5 B5:.5 D6:1", "E5:.5 G5:.5 C6:1 G5:.5 E5:.5 C5:1", "C5:.5 E5:.5 A5:1 E5:.5 C5:.5 A4:1",
  "F5:1 A5:1 D6:1 A5:1", "G5:1 B5:1 D6:1 B5:1", "G#5:1 B5:1 E6:1 B5:1", "E6:2 B5:1 G#5:1"],
(t, spb, i, a, M) => {
  const q = spb / 2;
  for (let k = 0; k < 8; k++) shami(t + k * q, a.bas + (k % 2 ? 24 : 12), q * 0.8, k % 2 ? 0.1 : 0.17);
  lead(shami, t, spb, M, 0.16, 0.9);
  taiko(t, 0.2, 85); taiko(t + spb * 2, 0.14, 85); derau(t + spb, 0.06, 0.07, 1800); derau(t + spb * 3, 0.06, 0.07, 1800);
  for (let k = 0; k < 8; k++) derau(t + k * q, 0.025, k % 2 ? 0.035 : 0.05, 8000, "highpass");
  if (i % 8 === 0) lonceng(t, a.t[0] + 24, 0.04);
});

/* TEMPUR (bos) — gelap, cepat, menekan (D minor, 168 BPM): bass menggedor, taiko berat, riff shamisen, seruling tajam menyusul */
lagu("tempur", 168, "Dm Dm Bb C Dm Bb A A Gm Gm F C Dm Bb A A", [
  "D5:.5 D5:.5 F5:.5 D5:.5 A5:1 G5:.5 F5:.5", "F5:.5 F5:.5 A5:.5 F5:.5 D6:1 C6:.5 A5:.5", "F5:.5 F5:.5 A5:.5 F5:.5 Bb5:1 A5:.5 F5:.5", "G5:.5 G5:.5 C6:.5 G5:.5 E6:1 D6:.5 C6:.5",
  "D6:1 A5:.5 D6:.5 F6:1 E6:.5 D6:.5", "D6:1 Bb5:.5 D6:.5 F6:1 D6:1", "C#6:.5 E6:.5 A6:1 G6:.5 E6:.5 C#6:1", "A5:.5 C#6:.5 E6:.5 C#6:.5 A5:2",
  "G5:.5 G5:.5 Bb5:.5 G5:.5 D6:1 C6:.5 Bb5:.5", "Bb5:.5 Bb5:.5 D6:.5 Bb5:.5 G6:1 F6:.5 D6:.5", "A5:.5 A5:.5 C6:.5 A5:.5 F6:1 E6:.5 C6:.5", "G5:.5 G5:.5 C6:.5 G5:.5 E6:1 G6:.5 E6:.5",
  "F6:1 D6:.5 A5:.5 D6:1 F6:1", "D6:.5 F6:.5 Bb6:1 A6:.5 F6:.5 D6:1", "E6:1 C#6:.5 A5:.5 E6:1 A6:1", "A5:.5 C#6:.5 E6:.5 A6:.5 E6:1 C#6:1"],
(t, spb, i, a, M) => {
  const q = spb / 2, s = spb / 4;
  for (let k = 0; k < 8; k++) shami(t + k * q, a.bas + 12 + (k % 4 === 3 ? 7 : 0), q * 0.8, k % 2 ? 0.1 : 0.17);
  pad(t, a.t.map(x => x - 12), spb * 4, 0.035);
  lead(shami, t, spb, M, 0.15, 0.9); if (i >= 4) lead(seruling, t, spb, M, 0.09);
  taiko(t, 0.75, 70); taiko(t + spb * 2, 0.55, 75); taiko(t + spb * 3.5, 0.26, 100);
  derau(t + spb, 0.12, 0.22, 1700); derau(t + spb * 3, 0.12, 0.22, 1700);
  for (let k = 1; k < 16; k += 2) derau(t + k * s, 0.03, 0.04, 7500, "highpass");
  if (i % 8 === 0) lonceng(t, a.t[0] + 24, 0.09);
  if (i % 8 === 7) for (let k = 0; k < 8; k++) taiko(t + spb * 3 + k * spb * 0.125, 0.2 + k * 0.06, 110);
});

function tick() {
  if (!ctx || !mode) return;
  const id = mode === "lobi" ? (P.gaya === "otomatis" ? tema : P.gaya) : mode, spb = 60 / BPM[id];
  while (nextT < ctx.currentTime + 0.4) { try { BIRAMA[id](nextT, spb, bar++); } catch (e) { console.warn("musik", id, e); } nextT += spb * 4; }
}
function jalan(m) {
  const c = siap(); if (!c) return;
  hentiFile();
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
const buka = () => { if (!mode) return bukaFile(); if (ctx && ctx.state !== "running") ctx.resume().then(() => { if (mode) { const m = mode; mode = null; jalan(m); } }).catch(() => {}); };
["pointerdown", "keydown", "touchend"].forEach(e => window.addEventListener(e, buka, { passive: true }));
export const lobi = (t) => { if (t && t !== tema) { tema = t; if (timer && P.gaya === "otomatis") berhenti(true); } mode = "lobi"; jalan("lobi"); };
export const tempur = () => jalan("tempur");
// lagu santai yang bisa dipilih pemain untuk lobby & halaman belajar; tanpa pilihan (null) = lagu belajar bergantian
const PILIHAN = [
  { id: "belajar1", nama: "Senja di Meja Belajar" },
  { id: "belajar2", nama: "Malam yang Tenang" },
  { id: "belajar3", nama: "Pagi di Teras" },
  { id: "jelajah", nama: "Kereta ke Kota Kecil" },
  { id: "game_mikir", nama: "Hmm, Sebentar" },
  { id: "shop2", nama: "Lemari Baru" },
];
const pilihan = () => PILIHAN.some(l => l.id === P.lagu) ? P.lagu : null;
export const Musik = {
  lobi, tempur, tema(id) { tutupPeta(); pilihLagu(id); }, sfx, hampir, halaman, peta, tutupPeta, berhenti() { dunia = null; suasana(null); berhenti(); hentiFile(); }, gaya: () => P.gaya, aktif: () => P.aktif, vol: () => P.vol,
  setGaya(id) { if ((!BIRAMA[id] && id !== "otomatis") || ["tempur", "kerajaan", "desa", "ruanggame", "maingame"].includes(id)) return; if (dunia && id === P.gaya) return; P.gaya = id; simpan(); if (dunia) { berhenti(); laguPeta(); } else if (mode === "lobi") { mode = null; jalan("lobi"); } },
  setAktif(b) { P.aktif = !!b; simpan(); if (master) master.gain.linearRampToValueAtTime(P.aktif ? P.vol : 0, ctx.currentTime + 0.3); if (mau) { if (P.aktif) bukaFile(); else matikan(); } suasana(); },
  daftar: PILIHAN, lagu: pilihan,
  setLagu(id) { P.lagu = id; if (mau === "belajar") kini = null; Musik.setAktif(true); if (!mau) halaman(); },
  setVol(v) { P.vol = Math.max(0, Math.min(1, v)); simpan(); if (master && P.aktif) master.gain.linearRampToValueAtTime(P.vol, ctx.currentTime + 0.1); aturBus(); },
};
window.Musik = Musik;

/* ---------- lagu rekaman (assets/musik/*.mp3) ---------- */
const LAGU = { belajar: ["belajar1", "belajar2", "belajar3"], toko: ["shop2"], jelajah: ["jelajah"], ruanggame: ["game1"], maingame: ["game2"], mikir: ["game_mikir"], npc: ["duel_npc"], bos: ["bos_oni"] };
const CADANGAN = { ruanggame: "ruanggame", maingame: "maingame", mikir: "maingame", npc: "tempur", bos: "tempur" };   // hemat data / lagu gagal diunduh → musik buatan kode
// halaman → lagu; null = hening (ujian, latihan mendengar & bicara, login). Yang tidak tertulis = lagu belajar.
const HALAMAN = [
  [/^(ujian\/.+|jlpt\/[^/]+\/[^/]+\/.+|jft-tes|sylabus-ujian|choukai|kaiwa|mensetsu|login|masuk|daftar|kunci)/, null],
  [/^(shop|gacha|inventory|wardrobe)/, "toko"],
  [/^(cerita|peta|budaya|lainnya|sj-|info-|dialek)/, "jelajah"],
  [/^duel/, "ruanggame"],
];
// tempat di Dunia → [lagu siang, lagu malam, suasana ("musim" = ikut musim & jam), lantai]; baris terakhir = ruangan lain
const PETA = [
  [/^kerajaan$/, "sendagi_siang", "sendagi_malam", "musim", "batu"],
  [/^halaman$/, "sendagi_siang", "sendagi_malam", "musim", "tanah"],
  [/^(ueno|sudou)$/, "taman", "sendagi_malam", "musim", "tanah"],
  [/^sekolah$/, "sekolah", "sendagi_malam", "musim", "batu"],
  [/^haneda$/, "haneda", "kota_malam", "bandara", "batu"],
  [/^tokyotower$/, "tokyotower", "kota_malam", "kota", "batu"],
  [/^shibuya$/, "shibuya", "shibuya", "shibuya", "batu"],
  [/^shinjuku$/, "shinjuku", "shinjuku", "shibuya", "batu"],
  [/^akihabara$/, "akihabara", "akihabara", "akihabara", "batu"],
  [/^asakusa$/, "asakusa", "asakusa_malam", "asakusa", "batu"],
  [/^desa$/, "pasar", "pasar", "ramai", "tanah"],
  [/^pelabuhan$/, "pulau", "pulau", "laut", "kayu"],
  [/^pulau/, "pulau", "pulau", "laut", "tanah"],
  [/^arena$/, "bos_oni", "bos_oni", null, "batu"],
  [/^(aula|kelas-|akademi|senjata)/, "sekolah", "sekolah", null, "kayu"],
  [/^(konbini|serbaada)$/, "konbini", "konbini", null, "batu"],
  [/^(baju|salon)$/, "shop2", "shop2", null, "kayu"],
  [/^(klinik|buku|lapakbuku)$/, "kafe", "kafe", null, "kayu"],
  [/^kafe$/, "kafe", "kafe", "ramai", "kayu"],
  [/^(ramen|kedai)$/, "pasar", "pasar", "ramai", "kayu"],
  [/^onsen$/, "kamar", "kamar", "air", "batu"],
  [/^kuil$/, "taman", "asakusa_malam", null, "kayu"],
  [/./, "kamar", "kamar", null, "kayu"],
];
PETA.forEach(([, a, b]) => { LAGU[a] ||= [a]; LAGU[b] ||= [b]; });
// dunia = tempat yang sedang tampil di peta (null = di luar peta); amb/ambMau = suara suasana yang berputar/diminta
let dunia = null, amb = null, ambMau = null;
// mau = lagu yang diminta halaman; kini = lagu yang sedang diunduh/diputar; putaran = nomor urut supaya unduhan yang kedaluwarsa dibuang
let mau = null, kini = null, putaran = 0, main = null, bus = null, suara = new Set(), tRedup = 0;
const hemat = () => { const c = navigator.connection || {}; return !!c.saveData || /2g$/.test(c.effectiveType || ""); };
const ambil = async (n) => {
  const r = await fetch("./assets/musik/" + n + ".mp3"); if (!r.ok) throw new Error(n + " " + r.status);
  const d = await r.arrayBuffer(); return new Promise((ok, no) => ctx.decodeAudioData(d, ok, no));
};
function aturBus(detik = 0.3) {
  if (!bus) return; const t = ctx.currentTime;
  bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(P.aktif ? P.vol * (tRedup ? 0.08 : 0.75) : 0, t + detik);
}
function matikan() {
  putaran++; kini = null; if (!main) return;
  const t = ctx.currentTime, { s, g } = main; main = null;
  g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.6); s.stop(t + 0.65);
}
function hentiFile() { mau = null; matikan(); }
/* MP3 punya jeda kosong di awal/akhir; dilewati supaya ulangannya mulus */
function tepi(b) {
  const d = b.getChannelData(0), n = d.length, k = Math.round(b.sampleRate * 0.12); let a = 0, z = n - 1;
  while (a < k && Math.abs(d[a]) < 5e-4) a++; while (z > n - k && Math.abs(d[z]) < 5e-4) z--;
  return [a === k ? 0 : a / b.sampleRate, (z + 1) / b.sampleRate];
}
function siapBus() { if (!bus) { bus = ctx.createGain(); bus.gain.value = 0; bus.connect(ctx.destination); } return bus; }
/* suara suasana (burung, ombak, keramaian) berputar di bawah lagu dan ikut mengecil saat ada suara orang */
async function suasana(n = ambMau) {
  ambMau = n; const nyala = n && P.aktif && ctx && ctx.state === "running" && !hemat();
  if (amb && (!nyala || amb.n !== n)) {
    if (amb.s) { const t = ctx.currentTime, { s, g } = amb; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.8); s.stop(t + 0.85); }
    amb = null;
  }
  if (!nyala || amb) return;
  const ini = amb = { n };
  try {
    const b = await ambil("suasana/" + n); if (amb !== ini) return;
    const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b; s.loop = true; [s.loopStart, s.loopEnd] = tepi(b);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1.5); s.connect(g); g.connect(siapBus()); s.start(); Object.assign(ini, { s, g }); aturBus();
  } catch (e) { console.warn("suasana", e); if (amb === ini) amb = null; }
}
/* cuaca = "semi" | "panas" | "gugur" | "dingin", ditambah "-malam" di malam hari (sama dengan nama gambar peta) */
function peta(id, cuaca) {
  const [, siang, malam, s, lantai] = PETA.find(([re]) => re.test(id)), [musim, gelap] = cuaca.split("-");
  const salju = musim === "dingin" && (s === "musim" || s === "shibuya");
  dunia = { id, lagu: gelap ? malam : siang, laut: s === "laut", lantai: salju ? "salju" : lantai };
  suasana(s !== "musim" ? s : gelap && musim !== "dingin" ? "malam" : musim); laguPeta();
}
function laguPeta() { if (P.gaya === "otomatis" && !hemat()) pilihLagu(dunia.lagu); else cadanganPeta(); }
function cadanganPeta() { if (dunia.laut && P.gaya === "otomatis") laut(); else lobi(dunia.id === "desa" ? "desa" : "kerajaan"); }
function tutupPeta() { if (dunia) Musik.berhenti(); }
async function putar(i) {
  const id = mau, L = id === "belajar" && pilihan() ? [pilihan()] : LAGU[id], no = ++putaran; let b;
  try { b = await ambil(L[i % L.length]); }
  catch (e) { console.warn("lagu", e); if (no === putaran) { mau = null; matikan(); if (dunia) cadanganPeta(); else if (CADANGAN[id]) jalan(CADANGAN[id]); } return; }
  if (no !== putaran) return;
  matikan(); kini = id; const ini = putaran;
  siapBus();
  const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b;
  if (L.length === 1) { s.loop = true; [s.loopStart, s.loopEnd] = tepi(b); }
  else s.onended = () => { if (ini === putaran) putar(i + 1); };
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 1); s.connect(g); g.connect(bus); s.start(); main = { s, g }; aturBus();
  master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.setValueAtTime(P.vol, t + 0.7);   // efek senjata di duel lewat master
}
function pilihLagu(id) {
  if (!LAGU[id]) return Musik.berhenti();
  if (mau === id) return;
  if (hemat() && !(id === "belajar" && pilihan())) { if (CADANGAN[id]) jalan(CADANGAN[id]); else Musik.berhenti(); return; }
  if (mode) berhenti();
  mau = id; putaran++; if (ctx && ctx.state === "running") bukaFile();
}
/* dipanggil tiap ketukan: browser baru mengizinkan suara setelah layar disentuh */
function bukaFile() {
  if (!P.aktif || !siap() || (ctx.state === "running" && siapSfx && (!mau || kini === mau))) return;
  (ctx.state === "running" ? Promise.resolve() : ctx.resume()).then(() => {
    if (!siapSfx) { siapSfx = true; if (!hemat()) ["balik", "hafal", "belum", "pilih", "benar", "salah"].forEach(n => muatSfx(n).catch(() => {})); }
    if (mau && kini !== mau) { kini = mau; putar(Math.floor(Math.random() * LAGU[mau].length)); }
  }).catch(() => {});
}
function halaman(h = location.hash.replace(/^#\/?/, "")) {
  if (/^dunia/.test(h)) return dunia ? undefined : hentiFile();   // peta memilih lagunya sendiri (Musik.peta)
  tutupPeta();
  if (/^game/.test(h)) return;   // Ruang Game memilih lagunya sendiri
  const x = HALAMAN.find(([re]) => re.test(h)); pilihLagu(x ? x[1] : "belajar");
}
window.addEventListener("hashchange", () => halaman());
document.addEventListener("visibilitychange", () => { if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {}); });   // HP dikunci / pindah aplikasi → diam

/* Ada suara orang (audio soal, TTS) → musik mengecil sampai suaranya selesai */
const bersuara = () => { for (const a of suara) if (a.paused || a.ended || a.error) suara.delete(a); return [...suara].some(a => !a.muted && a.volume > 0) || !!(window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)); };
function redup() {
  if (tRedup) return;
  tRedup = setInterval(() => { if (bersuara()) return; clearInterval(tRedup); tRedup = 0; aturBus(0.8); }, 300); aturBus(0.15);
}
{ const asli = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { const p = asli.apply(this, arguments); suara.add(this); if (bersuara()) redup(); return p; }; }
if (window.SpeechSynthesis) { const asli = SpeechSynthesis.prototype.speak; SpeechSynthesis.prototype.speak = function (u) { asli.call(this, u); redup(); }; }

/* ---------- SFX rekaman (assets/musik/sfx/*.mp3) ---------- */
const _sfx = new Map(), _akhir = {}; let siapSfx = false;
function muatSfx(n) { if (!_sfx.has(n)) { const p = ambil("sfx/" + n); _sfx.set(n, p); p.catch(() => _sfx.delete(n)); } return _sfx.get(n); }
async function sfx(n, keras = 1) {
  const t0 = performance.now(); if (!n || !P.aktif || !ctx || t0 - (_akhir[n] ?? -1e3) < 60) return; _akhir[n] = t0;
  try {
    if (ctx.state !== "running") await ctx.resume();
    const b = await muatSfx(n); if (!P.aktif || performance.now() - t0 > 1200) return;   // terlambat (jaringan lambat) → jangan berbunyi di saat yang salah
    const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = Math.min(1, P.vol * 1.4 * keras); s.connect(g); g.connect(ctx.destination); s.start();
  } catch (e) { console.warn("sfx", n, e); }
}
/* sisa waktu ujian (detik): berbunyi sekali saat tinggal 1 menit */
let _sisa = Infinity;
function hampir(s) { if (s <= 60 && s > 0 && _sisa > 60) sfx("waktu"); _sisa = s; }
halaman();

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
let tLangkah = 0; const _langkah = {};
/* dipanggil tiap frame selama karakter berjalan; tiap rekaman berisi dua langkah (detik 0 dan 0,36), dibunyikan satu-satu */
Musik.langkah = () => {
  if (!bisaSfx()) return; const t = ctx.currentTime; if (t - tLangkah < 0.34) return; tLangkah = t;
  const n = "langkah-" + (dunia?.lantai || "tanah"), b = _langkah[n];
  if (!b) { derau(t, 0.06, 0.09 * P.vol * 2, 700, "bandpass", 1.5); if (!hemat()) muatSfx(n).then(x => { _langkah[n] = x; }).catch(() => {}); return; }
  const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = 0.94 + Math.random() * 0.12; g.gain.value = P.vol * 0.55; s.connect(g); g.connect(ctx.destination); s.start(t, Math.random() < 0.5 ? 0 : 0.36, 0.33);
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
