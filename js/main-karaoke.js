/* MAIN · KARAOKE — pilih lagu, lalu karakter bernyanyi sungguhan: tiap ketukan memutar potongan vokal (lagu-karaoke.js, assets/dunia/karaoke) untuk suku kata itu.
 * Pas → nadanya tepat. Telat → nadanya turun, kecepatan → naik, salah tombol → meleset jauh dan goyang, terlewat → diam.
 * Vokal & iringan dibuat tools/karaoke/buat.py. Panggung: main-mesin.js. */
import { THREE, acak, bidang, bola, bunyi, cat, furi, jepit, kana, kanvas, konteks, kotak, kumpul, polos, senyap, tabung, ucapkan } from "./main-mesin.js?v=20270101kn";
import { LAGU } from "./lagu-karaoke.js?v=20270101kn";

const DIR = new URL("../assets/dunia/karaoke/", import.meta.url).href, VER = "?v=1", HURUF = "'Zen Kaku Gothic New','Noto Sans JP',sans-serif";
const PAS = .09, BOLEH = .25, WARNA = ["#2f7fe0", "#22a565", "#ff4fa3"], EMAS = "#ffd23f", FALS = "#ff5a4f", HITAM = () => cat("#1d2028", .5), LOGAM = () => cat("#cfd6df", .2, { metalness: .95 });
const simpan = (k, v) => { try { const o = JSON.parse(localStorage.getItem("shirose-karaoke") || "{}"); if (k) { o[k] = v; localStorage.setItem("shirose-karaoke", JSON.stringify(o)); } return o; } catch (e) { return {}; } };

const CSS = `.kr-pilih{position:absolute;inset:0;z-index:4;display:flex;flex-direction:column;gap:8px;padding:calc(64px + env(safe-area-inset-top)) 12px calc(12px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(20,12,56,.72),rgba(90,26,96,.78));align-items:center}
.kr-pilih h3{margin:0;font-size:19px;color:#fff}.kr-atur{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.kr-atur div{display:flex;border:2px solid #7db7ff;border-radius:14px;overflow:hidden}.kr-atur button{min-height:44px;padding:4px 14px;border:0;background:rgba(9,28,64,.85);color:#cfe4ff;font:inherit;font-weight:700;cursor:pointer}.kr-atur button[aria-pressed=true]{background:#4f9bff;color:#fff}
.kr-daftar{flex:1;min-height:0;width:min(100%,760px);overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,320px),1fr));gap:8px;align-content:start;grid-auto-rows:max-content;touch-action:pan-y;-webkit-overflow-scrolling:touch}
.kr-lagu{display:flex;align-items:center;gap:12px;min-height:66px;padding:8px 12px;border-radius:16px;border:2px solid #123a70;background:linear-gradient(#f4fbff,#cfe6ff);color:#10264a;font:inherit;text-align:left;cursor:pointer;touch-action:pan-y}
.kr-lagu:active{transform:translateY(2px)}.kr-lagu:focus-visible,.kr-atur button:focus-visible{outline:3px solid ${EMAS};outline-offset:-3px}.kr-lagu i{font-style:normal;font-size:28px;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;flex:none}
.kr-lagu span{flex:1;min-width:0}.kr-lagu b{font-size:18px;display:block;line-height:1.5}.kr-lagu small{display:block;color:#31548a;font-size:12px}.kr-lagu em{font-style:normal;font-weight:800;color:#8a4b00;font-size:13px;white-space:nowrap}
.kr-pilih>small{color:#e6d9ff;font-size:11px;text-align:center}
.kr-lirik{font-size:20px;line-height:1.9;display:block}.kr-suku{font-size:15px;letter-spacing:1px;display:block}.kr-suku i{font-style:normal;color:#9db8de}.kr-suku i.y{color:${EMAS}}.kr-suku i.f{color:#ff8f86}.kr-suku i.l{color:#6f7f9c;text-decoration:line-through}
@media (max-height:480px){.kr-pilih{padding-top:calc(8px + env(safe-area-inset-top));padding-right:60px}.kr-lirik{font-size:16px;line-height:1.7}.kr-suku{display:none}}`;

/** not → ketukan: beberapa suku kata digabung bila jaraknya lebih rapat dari `rapat` detik; baris lirik baru selalu mulai ketukan baru */
export function ketukan(L, rapat) {
  const awal = new Set(L.baris.map(b => b[0])), K = []; let br = -1;
  L.not.forEach(([t, l, p, s, m], i) => { if (awal.has(i)) br++; const k = K.at(-1); if (k && !awal.has(i) && t - k.t < rapat - .01) { k.akhir = t + l; k.kana += s; k.n = i; return; } K.push({ t, akhir: t + l, p, kana: s, mati: m, br, i, n: i, s: 0 }); });
  /* tiga tombol: batas rendah/tengah/tinggi dipilih supaya jumlahnya seimbang; nada yang sama selalu tombol yang sama */
  const u = [...new Set(K.map(k => k.p))].sort((a, b) => a - b); let baik = [1e9, 0, 0];
  for (let a = 1; a < u.length; a++) for (let b = a + 1; b <= u.length - 1 || b === a + 1 && b === u.length; b++) { const n = [0, 0, 0]; for (const k of K) n[k.p < u[a] ? 0 : b < u.length && k.p >= u[b] ? 2 : 1]++; const v = n.reduce((q, x) => q + x * x, 0); if (v < baik[0]) baik = [v, u[a], u[b] ?? 999]; }
  for (const k of K) k.j = k.p < baik[1] ? 0 : k.p >= baik[2] ? 2 : 1;
  K.forEach((k, i) => { k.sampai = Math.min(K[i + 1]?.t ?? 1e9, k.akhir); }); return K;
}
/** selisih waktu (detik, + = telat) dan selisih tombol → nada meleset berapa sen (100 = setengah nada) */
export const meleset = (d, beda = 0) => beda ? beda * 260 - Math.sign(beda) * 40 + d * 100 : Math.abs(d) < PAS ? 0 : -Math.sign(d) * (90 + (Math.abs(d) - PAS) / (BOLEH - PAS) * 140);

async function pilihLagu(S, cowok) {
  const w = document.createElement("div"), rekor = simpan(); w.className = "kr-pilih"; let sulit = rekor._sulit || 0, suara = rekor._suara || (cowok ? "c" : "w");
  const gy = document.createElement("style"), jd = S.el.querySelector(".mn-judul"), at = S.el.querySelector(".mn-atas"); gy.textContent = CSS; S.el.append(gy); jd.style.visibility = "hidden"; at.style.zIndex = 5;   // tombol ✕ tetap bisa dipencet
  w.innerHTML = `<h3>🎤 <span lang="ja">${furi("曲[きょく]を選[えら]んでください")}</span> · Pilih lagu</h3><div class="kr-atur"><div role="group" aria-label="Tingkat">${["Santai", "Normal"].map((n, i) => `<button type="button" data-l="${i}">${n}</button>`).join("")}</div><div role="group" aria-label="Suara penyanyi">${[["w", "👩 Suara cewek"], ["c", "👨 Suara cowok"]].map(([k, n]) => `<button type="button" data-v="${k}">${n}</button>`).join("")}</div></div>
    <div class="kr-daftar">${LAGU.map(l => `<button type="button" class="kr-lagu" data-id="${l.id}"><i style="background:linear-gradient(${l.warna})">${l.ikon}</i><span><b lang="ja">${furi(l.jp)}</b><small>${l.nama} · ${l.ket}</small></span>${rekor[l.id] ? `<em>👑 ${rekor[l.id]}点</em>` : ""}</button>`).join("")}</div><small>${senyap() ? "🔇 Suara permainanmu sedang mati. Nyalakan di Pengaturan supaya nyanyiannya terdengar.<br>" : ""}Suara: VOICEVOX:もち子(cv 明日葉よもぎ)・玄野武宏・波音リツ</small>`;
  const warnai = () => w.querySelectorAll(".kr-atur button").forEach(b => b.setAttribute("aria-pressed", b.dataset.l != null ? +b.dataset.l === sulit : b.dataset.v === suara)); warnai();
  w.querySelectorAll(".kr-atur button").forEach(b => { b.onclick = () => { if (b.dataset.l != null) simpan("_sulit", sulit = +b.dataset.l); else simpan("_suara", suara = b.dataset.v); warnai(); }; });
  S.el.append(w); S.el.querySelector(".mn-muat")?.remove();
  /* tombol acak di bawah daftar memakai baris tombol biasa */
  const L = await new Promise(ok => { w.querySelectorAll(".kr-lagu").forEach(b => { b.onclick = () => ok(LAGU.find(l => l.id === b.dataset.id)); }); const a = document.createElement("div"); a.className = "mn-tombol"; a.innerHTML = `<button type="button" class="utama">🎲 Lagu acak<small>おまかせ</small></button>`; a.firstChild.onclick = a.firstChild.onpointerdown = () => ok(LAGU[Math.floor(Math.random() * LAGU.length)]); w.insertBefore(a, w.lastElementChild); });
  w.remove(); jd.style.visibility = at.style.zIndex = ""; return { L, sulit, suara };
}

const muatan = new Map();
const muat = (a, nama) => { if (!muatan.has(nama)) { if (muatan.size > 3) muatan.delete(muatan.keys().next().value); const p = fetch(DIR + nama + ".mp3" + VER).then(r => { if (!r.ok) throw Error(r.status + " " + nama); return r.arrayBuffer(); }).then(b => new Promise((ok, no) => a.decodeAudioData(b, ok, no))); p.catch(() => muatan.delete(nama)); muatan.set(nama, p); } return muatan.get(nama); };
/* sebagian browser menyisakan jeda pembuka MP3 (±50 md). Panjang aslinya diketahui, jadi sisanya = geseran */
const geseran = (b, lama) => { const d = b.duration - lama; return d > .02 && d < .15 ? Math.min(d, 1105 / b.sampleRate) : 0; };

export async function karaoke(S) {
  const latar = kanvas(8, 512, (x) => { const g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, "#2a1c66"); g.addColorStop(1, "#c24fa0"); x.fillStyle = g; x.fillRect(0, 0, 8, 512); }); S.scene.background = latar.tex;
  window.Musik?.hening?.(true); S.lepas(() => window.Musik?.hening?.(false));
  const P = await S.orang(), tm = (S.info.teman || [])[0], T = tm && !S.info.hemat ? await S.orang(tm, true) : null; if (!S.hidup()) return;
  S.scene.add(P.grup); P.grup.position.set(T ? -.9 : 0, 0, .3); if (T) { T.grup.position.set(1.3, 0, -.5); T.grup.rotation.y = -.3; S.scene.add(T.grup); }
  /* panggung */
  const lr = kanvas(1024, 512, () => {}); S.scene.add(kotak(7.4, 3.9, .2, HITAM(), 0, 4.1, -3), bidang(7, 3.5, new THREE.MeshBasicMaterial({ map: lr.tex }), 0, 4.1, -2.87), tabung(5, 5, .1, cat("#3a2a6a", .25, { clearcoat: .8 }), 0, -.06, 0));
  const mk = kumpul(tabung(.05, .04, .5, HITAM(), 0, 0, 0), bola(.11, LOGAM(), 0, .3, 0)); P.pegang(P.kanan, mk, 0, 4, 10);
  const ls = ["#ff4fa3", "#4fc3f7"].map((c, i) => { const l = new THREE.SpotLight(c, 70, 14, .5, .6); l.position.set(i ? 3 : -3, 6.5, 3); S.scene.add(l, l.target); return l; }); S.langit.intensity = .9;
  S.bingkai([0, 3.1, 0], [.12, .06, 1], 6.6, 6, 1.5); S.nanti(30, () => S.bingkai([0, 3.3, -.6], [.1, .05, 1], 6.6, 6));
  let ny = 0, tg = 0, goyang = 0; const gaya = S.tiap((dt, t) => { ny = Math.max(0, ny - dt * 1.8); tg = Math.max(0, tg - dt * 1.5); goyang = Math.max(0, goyang - dt * 1.6); P.kanan.ke(-26, 218 + Math.sin(t * 3) * 3, 60); P.kiri.ke(60 + tg * 30, 150 + tg * 130 + Math.sin(t * 3) * 10, 30); P.kepala(Math.sin(t * 1.6) * .14 + Math.sin(t * 26) * .1 * goyang, -ny * .2); P.grup.rotation.z = Math.sin(t * 2.4) * .035; if (T) { const k = goyang > .1; T.kanan.ke(k ? -30 : -34 + Math.abs(Math.sin(t * 5)) * 18, k ? 236 : 190, k ? 40 : 60); T.kiri.ke(k ? 30 : 34 - Math.abs(Math.sin(t * 5)) * 18, k ? 236 : 190, k ? 40 : 60); T.grup.rotation.z = Math.sin(t * 2.4 + 1) * .05; } ls.forEach((l, i) => l.target.position.set(Math.sin(t * 1.2 + i * 2) * 2, 0, 0)); });
  S.lepas(gaya);

  const { L, sulit, suara } = await pilihLagu(S, S.info.kar?.body !== "female"); if (!S.hidup()) return;
  const K = ketukan(L, sulit ? .5 : .9); S.K = K;
  const gelap = parseInt(L.warna[0].slice(1, 3), 16) < 90, bulir = Array.from({ length: 36 }, () => [acak(1024), acak(512), acak(6, 16), acak(3)]);
  const layar = (i, hitung = "") => { const x = lr.x, g = x.createLinearGradient(0, 0, 0, 512), a = L.baris[i], b = L.baris[i + 1]; g.addColorStop(0, L.warna[0]); g.addColorStop(1, L.warna[1]); x.fillStyle = g; x.fillRect(0, 0, 1024, 512); x.fillStyle = gelap ? "#fff6c8aa" : "#ffffff99"; for (const [p, q, r, s] of bulir) { x.beginPath(); x.ellipse(p, q, r, r * .6, s, 0, 7); x.fill(); } x.textAlign = "center"; x.lineJoin = "round"; const tulis = (s, y, f, w = "#fff") => { x.font = `900 ${f}px ${HURUF}`; x.lineWidth = f * .2; x.strokeStyle = "#1e3a78"; x.strokeText(s, 512, y, 960); x.fillStyle = w; x.fillText(s, 512, y, 960); }; if (!a) { tulis(polos(L.jp), 190, 104); tulis(hitung || L.nama, 300, hitung ? 96 : 46, "#ffe9a8"); } else { tulis(polos(a[1]), 180, 88); tulis(a[2], 262, 40, "#ffe9a8"); if (b) { x.globalAlpha = .7; tulis(polos(b[1]), 420, 48); x.globalAlpha = 1; } } lr.tex.needsUpdate = true; }; layar(-1);

  /* suara: satu garis waktu untuk iringan, vokal, dan not */
  S.kata("🎶 Menyiapkan lagu…"); const a = senyap() ? null : konteks(); let vk = null, ir = null;
  if (a) { try { [vk, ir] = await Promise.all([muat(a, L.id + "-" + suara), muat(a, L.id + "-i")]); } catch (e) { console.warn("karaoke:", e.message); window.toast?.("Suara lagunya gagal diunduh. Nadanya diganti bunyi sederhana."); } } if (!S.hidup()) return;
  const induk = a && a.createGain(), sumber = new Set(); if (a) { induk.connect(a.destination); S.lepas(() => { sumber.forEach(s => { try { s.stop(); } catch (e) {} }); induk.disconnect(); }); }
  const gv = a && a.createGain(); if (a) { gv.gain.value = 1; gv.connect(induk); const e = a.createDelay(.5), f = a.createGain(), b = a.createGain(); e.delayTime.value = .17; f.gain.value = .28; b.gain.value = .22; gv.connect(e); e.connect(f).connect(e); e.connect(b).connect(induk); }   // gema ruang karaoke
  const gsr = vk ? geseran(vk, L.lama) : 0, tunda = a ? Math.min(.25, a.outputLatency || a.baseLatency || 0) : 0; let t0 = 0, mulai = 0, henti = 0;
  /* jam lagu: jam audio kalau ada suara, kalau tidak jam biasa. Berhenti selama layar ditinggalkan */
  const jalanAudio = !!(a && ir), jam = () => jalanAudio ? a.currentTime - t0 - tunda : (performance.now() - mulai - henti) / 1000;
  S.jam = jam;   // untuk tes
  const lihat = () => { if (jalanAudio) { (document.hidden ? a.suspend() : a.resume()).catch(() => {}); return; } if (document.hidden) lihat.t = performance.now(); else if (lihat.t) { henti += performance.now() - lihat.t; lihat.t = 0; } }; document.addEventListener("visibilitychange", lihat); S.lepas(() => { document.removeEventListener("visibilitychange", lihat); if (a?.state === "suspended") a.resume().catch(() => {}); });
  if (jalanAudio) { if (a.state !== "running") await Promise.race([a.resume().catch(() => {}), S.tunggu(800)]); const s = a.createBufferSource(), g = a.createGain(); s.buffer = ir; g.gain.value = .8; s.connect(g).connect(induk); t0 = a.currentTime + .25; s.start(t0, geseran(ir, L.lama)); sumber.add(s); } mulai = performance.now() + 250;
  let kini = null; const log = S.nyanyian = [];
  const redam = () => { if (!kini) return; const { s, g } = kini, t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + .035); try { s.stop(t + .05); } catch (e) {} kini = null; };
  /** nyanyikan ketukan k dengan nada meleset `sen` */
  const nyanyi = (k, sen, d) => {
    log.push([k.kana, k.j, Math.round(sen)]); const lama = Math.max(.16, k.sampai - k.t - Math.max(0, d));
    if (!vk) { bunyi.nada(440 * 2 ** ((k.p - 69 + sen / 100 - (suara === "c" ? 12 : 0)) / 12), lama, "triangle", .22); return; }
    redam(); const s = a.createBufferSource(), g = a.createGain(), t = a.currentTime, r = 2 ** (sen / 1200), m = Math.min(k.mati, .07), n = lama + m; s.buffer = vk; s.playbackRate.value = r; s.connect(g).connect(gv);
    if (Math.abs(sen) > 60) { const o = a.createOscillator(), q = a.createGain(); o.frequency.value = 5.2 + Math.random(); q.gain.value = r * Math.min(.03, Math.abs(sen) * .00011); o.connect(q).connect(s.playbackRate); o.start(t); o.stop(t + n + .1); }   // suara fals juga goyang
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .012); g.gain.setValueAtTime(1, t + Math.max(.02, n - .03)); g.gain.linearRampToValueAtTime(0, t + n + .05);
    s.start(t, Math.max(0, k.t - m + gsr), (n + .08) * r); kini = { s, g }; sumber.add(s); s.onended = () => { sumber.delete(s); if (kini?.s === s) kini = null; };
  };

  /* lintasan: tiga baris tinggi nada; panjang balok = lamanya dinyanyikan */
  const c = document.createElement("canvas"), H = S.H < 480 ? 84 : 132; c.style.cssText = `width:min(96vw,680px);height:${H}px;position:static;border-radius:16px;background:rgba(9,28,64,.86);border:2px solid #7db7ff`; S.el.querySelector(".mn-bawah").insertBefore(c, S.el.querySelector(".mn-tombol")); const x = c.getContext("2d"), dpr = Math.min(2, devicePixelRatio || 1);
  let combo = 0, maks = 0, jml = [0, 0, 0], nilai = 0, baris = -2, sudahLirik = ""; const jejak = [];   // jml = pas, fals, terlewat
  const tekan = (j) => {
    const t = jam(); let k = null; for (const o of K) if (!o.s && Math.abs(o.t - t) < BOLEH && (!k || Math.abs(o.t - t) < Math.abs(k.t - t))) k = o; if (!k) return;
    const d = t - k.t, beda = j - k.j, sen = meleset(d, beda); k.sen = sen; k.s = sen ? 2 : 1; nyanyi(k, sen, d); ny = 1;
    if (!sen) { jml[0]++; nilai++; combo++; maks = Math.max(maks, combo); tg = 1; S.pop(combo && combo % 10 === 0 ? combo + " combo!" : "ぴったり！", .78, .53); if (combo % 10 === 0) S.konfeti([0, 4, .5]); }
    else { jml[1]++; nilai += beda ? .1 : .55; combo = 0; goyang = Math.min(1, Math.abs(sen) / 250); S.pop(beda ? "音がちがう" : d > 0 ? "おそい↓" : "はやい↑", .78, .53); }
  };
  S.kunciTombol({ ArrowDown: d => d && tekan(0), ArrowRight: d => d && tekan(1), ArrowUp: d => d && tekan(2), 1: d => d && tekan(0), 2: d => d && tekan(1), 3: d => d && tekan(2) });
  S.tombol([["r", "🔽 Rendah", "低い", { turun: () => tekan(0) }], ["t", "⏺ Tengah", "中", { turun: () => tekan(1) }], ["a", "🔼 Tinggi", "高い", { turun: () => tekan(2) }]]); S.el.querySelectorAll(".mn-bawah .mn-tombol button").forEach((b, i) => { b.style.background = WARNA[i]; b.style.color = "#fff"; b.querySelector("small").style.color = "#fff"; });
  const akhir = K.at(-1).akhir + .8, Y = (j) => H * (j === 2 ? .2 : j === 1 ? .5 : .8);
  S.kata("🎤 Ketuk saat balok menyentuh garis. Pas = merdu, meleset = fals!");
  await new Promise(ok => { const h = S.tiap(() => {
    const t = jam(), w = c.clientWidth, px = w < 500 ? 70 : 110, v = w < 500 ? 110 : 150; if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = H * dpr; } x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, H);
    for (let j = 0; j < 3; j++) { x.fillStyle = WARNA[j] + "26"; x.fillRect(0, Y(j) - H * .14, w, H * .28); } x.fillStyle = "#fff"; x.fillRect(px - 2, 4, 4, H - 8);
    for (const k of K) {
      if (!k.s && t - k.t > BOLEH) { k.s = 3; combo = 0; jml[2]++; } const X = px + (k.t - t) * v, W = Math.max(26, (k.sampai - k.t) * v - 5); if (X > w + 10 || X + W < -10) continue; const y = Y(k.j), b = H * .22;
      x.globalAlpha = k.s === 3 ? .35 : 1; x.fillStyle = k.s === 1 ? EMAS : k.s === 2 ? FALS : WARNA[k.j]; x.strokeStyle = "#fff"; x.lineWidth = 2; x.beginPath(); x.roundRect(X, y - b / 2, W, b, b / 2); x.fill(); x.stroke(); x.fillStyle = k.s === 1 ? "#4a2c00" : "#fff"; x.font = `900 ${H > 100 ? 17 : 13}px ${HURUF}`; x.textAlign = "left"; x.textBaseline = "middle"; x.fillText(k.kana, X + 8, y + 1, Math.max(18, W - 12)); x.globalAlpha = 1;
    }
    /* jejak suara yang benar-benar keluar */
    const ak = K.find(k => (k.s === 1 || k.s === 2) && t >= k.t - BOLEH && t < k.sampai); if (ak) { const y = Y(ak.j) - jepit(ak.sen / 260, -1.3, 1.3) * H * .3 + (ak.sen ? Math.sin(t * 33) * 3 : 0); jejak.push([t, jepit(y, 6, H - 6), ak.sen ? "#ffb3ad" : "#fff2b0"]); } while (jejak.length && jejak[0][0] < t - 1) jejak.shift(); for (const [q, y, wr] of jejak) { x.fillStyle = wr; x.beginPath(); x.arc(px + (q - t) * v, y, 3.4, 0, 7); x.fill(); } if (combo > 2) { x.fillStyle = EMAS; x.font = "800 13px sans-serif"; x.textAlign = "right"; x.fillText(combo + " combo", w - 10, 14); }
    /* lirik */
    const aw = K[0].t, br = t < aw - 2 ? -1 : (K.findLast?.(k => k.t - .45 <= t) ?? [...K].reverse().find(k => k.t - .45 <= t) ?? K[0]).br, ht = t < aw ? Math.ceil((aw - t) / (60 / L.bpm)) : 0, hit = ht > 0 && ht < 4 ? String(ht) : "", kn = br + hit; if (kn !== baris) { baris = kn; layar(br, hit); }
    if (br >= 0) { const B = L.baris[br], ls = K.filter(k => k.br === br), z = `<span class="kr-lirik" lang="ja">${furi(B[1])}</span><span class="kr-suku" lang="ja">${ls.map(k => `<i class="${["", "y", "f", "l"][k.s]}">${k.kana}</i>`).join(" ")}</span><small>${B[3]}</small>`; if (z !== sudahLirik) { sudahLirik = z; S.kata(z); } }
    if (t > akhir) { h(); ok(); }
  }); });
  c.remove(); S.tombol(); if (jalanAudio) induk.gain.setTargetAtTime(0, a.currentTime, .5); gaya(); S.kata(); S.titikKonfeti = [0, 4, 1];
  const nl = Math.round(nilai / K.length * 100), lama = simpan()[L.id] || 0; if (nl > lama) simpan(L.id, nl); S.pop(nl + "点！"); S.sfx(nl > 50 ? "menang" : "selesai", .6); await S.tunggu(900);
  const [jp, rt, arti] = nl >= 88 ? ["歌手[かしゅ]みたいですね！", "Kashu mitai desu ne!", "Kayak penyanyi beneran!"] : nl >= 65 ? ["歌[うた]が上手[じょうず]ですね！", "Uta ga jōzu desu ne!", "Nyanyimu bagus, ya!"] : nl >= 35 ? ["もう一回[いっかい]歌[うた]いましょう！", "Mō ikkai utaimashō!", "Ayo nyanyi sekali lagi!"] : ["私[わたし]は音痴[おんち]です。", "Watashi wa onchi desu.", "Saya buta nada (fals)."]; S.info.kal = [jp, rt, arti];
  S.tamat(nl >= 80 ? 3 : nl >= 50 ? 2 : 1, `<span lang="ja">${furi(L.jp)}</span> · <b>${nl}点</b>${nl > lama && lama ? " · rekor baru!" : ""}<br>🎯 Pas ${jml[0]} · 😬 Fals ${jml[1]} · 🤐 Terlewat ${jml[2]} · combo ${maks}`);
}
