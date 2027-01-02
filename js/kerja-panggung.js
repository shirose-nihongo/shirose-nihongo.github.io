/* KERJA · PANGGUNG — ruang kerja sambilan: tempat (meja, kompor, rak, …), pemain, tamu, dan gerakan tiap aksi (ambil, tuang, masak, antar, bayar, …).
 * Dua penggambar dengan perintah yang sama: 2D (DOM, di sini) dan 3D (kerja-panggung3d.js, dimuat hanya bila dipakai). Tanpa WebGL tetap 2D.
 * Tempat: [id, gambar, nama, x, y, opsi] dalam persen lantai (y 0 = dinding belakang). opsi: j = jenis, aku/tamu = [dx, dy] titik berdiri. */
import { charSvg } from "./chibi.js";

export const DIAM = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const jeda = (ms) => new Promise(ok => setTimeout(ok, DIAM() ? Math.min(ms, 120) : ms));

/* ---------- gerakan tiap aksi, sama untuk 2D dan 3D ---------- */
const dari = (o) => o.dari || o.ke || o.di, ke = (o) => o.ke || o.di || o.dari;
export const AKSI = {
  async ambil(P, o) { await P.jalan("aku", dari(o)); P.sikap("jangkau"); await P.terbang(o.ikon, dari(o), "aku"); P.bawa(o.ikon); P.sikap("pegang"); if (o.ke && o.ke !== dari(o)) await P.jalan("aku", o.ke); },
  async taruh(P, o) { await P.jalan("aku", ke(o)); P.bawa(""); await P.terbang(o.ikon, "aku", ke(o)); P.taruh(ke(o), o.ikon); P.sikap("biasa"); },
  async tuang(P, o) { await P.jalan("aku", ke(o)); P.sikap("tuang"); P.bawa(o.ikon); P.efek("tetes", ke(o)); await jeda(900); P.bawa(""); P.taruh(ke(o), o.hasil || o.ikon); P.sikap("biasa"); },
  async masak(P, o) { await P.jalan("aku", ke(o)); P.sikap("aduk"); P.taruh(ke(o), o.ikon); P.getar(ke(o)); P.efek("api", ke(o)); P.efek("uap", ke(o)); await jeda(700); P.getar(ke(o)); P.efek("uap", ke(o)); await jeda(600); if (o.hasil) P.taruh(ke(o), o.hasil); P.efek("bintang", ke(o)); await jeda(300); P.sikap("biasa"); },
  async antar(P, o) { if (o.dari) await AKSI.ambil(P, { ikon: o.ikon, dari: o.dari }); else P.bawa(o.ikon); P.sikap("nampan"); await P.jalan("aku", o.orang || o.ke); P.bawa(""); await P.terbang(o.ikon, "aku", o.ke || o.orang); if (o.ke) P.taruh(o.ke, o.ikon); P.efek("hati", o.orang || o.ke); P.sikap("bungkuk"); await jeda(500); P.sikap("biasa"); },
  async tamu(P, o) { await P.jalan("aku", o.ke); P.sikap("ajak"); await P.jalan(o.orang, o.ke); P.efek("hati", o.orang); await jeda(300); P.sikap("biasa"); },
  async bayar(P, o) { await P.jalan("aku", ke(o)); await P.terbang(o.ikon || "💴", o.orang || "pintu", ke(o)); P.getar(ke(o)); window.Musik?.sfx("koin", .6); await P.terbang("🧾", ke(o), o.orang || "aku"); P.sikap("bungkuk"); await jeda(400); P.sikap("biasa"); },
  async pindai(P, o) { await P.jalan("aku", ke(o)); await P.terbang(o.ikon, o.orang || "aku", ke(o)); P.efek("sinar", ke(o)); window.Musik?.sfx("koin", .35); await jeda(350); P.efek("bintang", ke(o)); },
  async lap(P, o) { await P.jalan("aku", ke(o)); P.sikap("lap"); await P.gosok("🧽", ke(o)); P.efek("bintang", ke(o)); P.sikap("biasa"); },
  async cuci(P, o) { await P.jalan("aku", ke(o)); P.sikap("lap"); P.efek("tetes", ke(o)); P.efek("gelembung", ke(o)); await P.gosok(o.ikon || "🫧", ke(o)); P.efek("bintang", ke(o)); P.sikap("biasa"); },
  async lipat(P, o) { await P.jalan("aku", ke(o)); P.sikap("lap"); P.taruh(ke(o), o.ikon); await P.lipat(ke(o)); if (o.hasil) P.taruh(ke(o), o.hasil); P.efek("bintang", ke(o)); P.sikap("biasa"); },
  async bungkus(P, o) { await P.jalan("aku", ke(o)); P.sikap("aduk"); P.taruh(ke(o), o.ikon); await P.terbang(o.kertas || "🎀", "aku", ke(o)); await P.lipat(ke(o)); P.taruh(ke(o), o.hasil || "🎁"); P.efek("bintang", ke(o)); P.sikap("biasa"); },
  async foto(P, o) { await P.jalan("aku", ke(o)); P.sikap("pose"); await jeda(600); P.efek("kilat", "aku"); window.Musik?.sfx("pilih"); await jeda(700); P.efek("hati", o.orang || "aku"); P.sikap("biasa"); },
  async mantra(P, o) { await P.jalan("aku", ke(o)); P.sikap("pose"); P.efek("hati", o.orang || "aku"); await jeda(550); P.sikap("biasa"); },
  async yugiri(P, o) { await P.jalan("aku", ke(o)); P.sikap("aduk"); P.bawa(o.ikon); P.efek("tetes", ke(o)); P.getar(ke(o)); await jeda(450); P.efek("tetes", ke(o)); await jeda(450); P.bawa(""); P.taruh(ke(o), o.hasil || o.ikon); P.sikap("biasa"); },
  async salam(P, o) { if (ke(o)) await P.jalan("aku", ke(o)); P.sikap("bungkuk"); await jeda(700); P.sikap("biasa"); },
  async sepeda(P, o) { P.sikap("pegang"); P.bawa("📰"); await P.jalan("aku", ke(o), 900); P.bawa(""); await P.terbang("📰", "aku", ke(o)); P.efek("bintang", ke(o)); window.Musik?.sfx("pilih"); P.sikap("biasa"); },
};

/* ---------- 2D ---------- */
export const CSS2D = `
.kj-p2{position:relative;overflow:hidden;width:100%;height:100%;touch-action:manipulation}
.kj-p2 .kj-dinding{position:absolute;left:0;right:0;top:0;height:34%}
.kj-p2 .kj-lantai{position:absolute;left:0;right:0;top:34%;bottom:0}
.kj-st,.kj-org,.kj-brg,.kj-efek{position:absolute;pointer-events:none;transform:translate(-50%,-100%)}
.kj-st{display:flex;flex-direction:column;align-items:center;line-height:1}
.kj-st i{font-style:normal;font-size:min(9vw,40px);filter:drop-shadow(0 3px 2px #0005)}
.kj-st small{font-size:10px;font-weight:700;background:#fffd;color:#1d2340;border-radius:6px;padding:2px 5px;margin-top:2px;white-space:nowrap}
.kj-st b{position:absolute;left:50%;top:-12px;transform:translateX(-50%);font-size:24px;white-space:nowrap;line-height:1}
.kj-org{width:min(21%,92px);transition:left .5s ease-in-out,top .5s ease-in-out}
.kj-org>div{transform-origin:50% 100%;transition:transform .25s}
.kj-org svg{display:block;width:100%;height:auto;overflow:visible}
.kj-org em{display:block;font-style:normal;font-size:52px;text-align:center}
.kj-org.jalan>div{animation:kj-jalan .28s ease-in-out infinite}
.kj-org u{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);font-size:26px;text-decoration:none;white-space:nowrap}
.kj-org s{position:absolute;left:50%;bottom:-4px;transform:translateX(-50%);font-size:34px;text-decoration:none}
@keyframes kj-jalan{0%,100%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6px) rotate(3deg)}}
.kj-org[data-sikap=bungkuk]>div{transform:rotate(14deg) translateY(4px)}
.kj-org[data-sikap=jangkau]>div{transform:scale(1.06,.94)}
.kj-org[data-sikap=lap]>div,.kj-org[data-sikap=aduk]>div{animation:kj-aduk .45s ease-in-out infinite}
.kj-org[data-sikap=tuang]>div{transform:rotate(9deg)}
.kj-org[data-sikap=pose]>div{animation:kj-pose .6s ease-in-out infinite}
.kj-org[data-sikap=ajak]>div{transform:rotate(-7deg)}
@keyframes kj-aduk{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(7deg)}}
@keyframes kj-pose{0%,100%{transform:rotate(-6deg) translateY(0)}50%{transform:rotate(6deg) translateY(-8px)}}
.kj-brg{font-size:28px;z-index:2000}
.kj-efek{font-size:18px;z-index:2100;animation:kj-efek .9s ease-out both}
@keyframes kj-efek{from{opacity:1;margin:0}to{opacity:0;margin-top:-46px}}
.kj-efek.tetes{animation-name:kj-tetes;width:5px;height:12px;border-radius:5px;background:#4fc3f7}
@keyframes kj-tetes{from{opacity:1;margin-top:-52px}to{opacity:.4;margin-top:-6px}}
.kj-getar{animation:kj-getar .12s linear 5}
@keyframes kj-getar{0%,100%{margin-left:0}33%{margin-left:-4px}66%{margin-left:4px}}
.kj-kilat{position:absolute;inset:0;background:#fff;z-index:3000;pointer-events:none;animation:kj-kilat .6s ease-out both}
@keyframes kj-kilat{to{opacity:0}}
.kj-cuaca{position:absolute;inset:0;pointer-events:none;z-index:2500}
.kj-cuaca i{position:absolute;top:-16px;width:2px;height:16px;background:#bfe6ff;animation:kj-hujan .8s linear infinite}
.kj-cuaca.salju i{width:6px;height:6px;border-radius:50%;background:#fff;animation-duration:3s}
@keyframes kj-hujan{to{transform:translateY(60vh)}}
.kj-cuaca.subuh{background:linear-gradient(#1b2a5c88,#6a4a8a44 60%,#0000)}
@media (prefers-reduced-motion:reduce){.kj-p2 *{animation:none!important;transition:none!important}}`;

const EFEK = { uap: ["♨️", 3], api: ["🔥", 2], hati: ["💗", 3], bintang: ["✨", 3], gelembung: ["🫧", 5], sinar: ["🔴", 1] };

export function panggung2D(wadah, { tema, stasiun, pemain, kendaraan }) {
  const el = document.createElement("div"); el.className = "kj-p2";
  el.innerHTML = `<div class="kj-dinding" style="background:${tema.dinding}"></div><div class="kj-lantai" style="background:${tema.lantai}"></div>`;
  wadah.append(el);
  const ST = new Map(), ORG = new Map(); let hidup = true;
  const px = (x) => x + "%", py = (y) => (32 + y * .66) + "%", zi = (y) => Math.round(y * 10) + 10;
  const taruhDi = (e, x, y, z = zi(y)) => { e.style.left = px(x); e.style.top = py(y); e.style.zIndex = z; };
  for (const [id, gambar, nama, x, y, o = {}] of stasiun) {
    const d = document.createElement("div"); d.className = "kj-st"; d.dataset.st = id; d.innerHTML = `<b></b><i>${gambar}</i><small>${nama}</small>`; taruhDi(d, x, y); el.append(d); ST.set(id, { x, y, o, d });
  }
  const titik = (nama) => ORG.get(nama) || ST.get(nama) || { x: 50, y: 100 };
  const di = (s, siapa) => { const [dx, dy] = (siapa === "aku" ? s.o.aku : s.o.tamu) || (siapa === "aku" ? [0, 17] : [0, -9]); return { x: Math.max(8, Math.min(92, s.x + dx)), y: Math.max(8, Math.min(100, s.y + dy)) }; };
  const gambarOrang = (kar) => (typeof kar === "string" ? `<em>${kar}</em>` : charSvg(kar));
  /* posisi dalam piksel di dalam panggung; orang: setinggi tangannya */
  const piksel = (nama) => { const t = titik(nama), e = t.d, r = el.getBoundingClientRect(), b = e?.getBoundingClientRect(); if (!b) return [r.width * .5, r.height]; return ORG.has(nama) ? [b.left - r.left + b.width / 2, b.top - r.top + b.height * .55] : [b.left - r.left + b.width / 2, b.top - r.top + 8]; };
  const P = {
    mode: "2d", el,
    async orang(id, kar, st) {
      ORG.get(id)?.d.remove(); const d = document.createElement("div"); d.className = "kj-org"; d.dataset.org = id; d.innerHTML = `<div>${gambarOrang(kar)}</div><u></u>${id === "aku" && kendaraan ? `<s>${kendaraan}</s>` : ""}`;
      const s = ST.get(st) || { x: 50, y: 60, o: {} }, p = di(s, id); const o = { ...p, d }; ORG.set(id, o); taruhDi(d, p.x, p.y); el.append(d);
    },
    hapusOrang(id) { ORG.get(id)?.d.remove(); ORG.delete(id); },
    async jalan(id, st, ms = 520) {
      const o = ORG.get(id), s = ST.get(st) || (ORG.get(st) && { x: ORG.get(st).x, y: ORG.get(st).y, o: { aku: [-13, 8] } }); if (!o || !s) return;
      const p = di(s, id); if (Math.hypot(p.x - o.x, p.y - o.y) < 1) return;
      o.x = p.x; o.y = p.y; o.d.style.transitionDuration = ms + "ms"; o.d.classList.add("jalan"); taruhDi(o.d, p.x, p.y); await jeda(ms + 20); o.d.classList.remove("jalan");
    },
    sikap(s) { const o = ORG.get("aku"); if (o) o.d.dataset.sikap = s; },
    bawa(ikon) { const u = ORG.get("aku")?.d.querySelector("u"); if (u) u.textContent = ikon || ""; },
    async terbang(ikon, a, b) {
      if (!hidup) return; const [x1, y1] = piksel(a), [x2, y2] = piksel(b), s = document.createElement("span"); s.className = "kj-brg"; s.textContent = ikon; s.style.left = x1 + "px"; s.style.top = y1 + "px"; el.append(s);
      const j = s.animate?.([{ left: x1 + "px", top: y1 + "px" }, { left: (x1 + x2) / 2 + "px", top: Math.min(y1, y2) - 46 + "px" }, { left: x2 + "px", top: y2 + "px" }], { duration: DIAM() ? 60 : 480, easing: "ease-in-out" });
      await Promise.race([j?.finished, jeda(520)]); s.remove();
    },
    taruh(st, ikon) { const b = ST.get(st)?.d.querySelector("b"); if (b) b.textContent = ikon || ""; },
    efek(nama, st) {
      if (nama === "kilat") { const k = document.createElement("div"); k.className = "kj-kilat"; el.append(k); setTimeout(() => k.remove(), 700); return; }
      const [x, y] = piksel(st), [g, n] = EFEK[nama] || ["", 6];
      for (let i = 0; i < n; i++) { const s = document.createElement("span"); s.className = "kj-efek " + nama; s.textContent = g; s.style.left = x + (Math.random() - .5) * (nama === "tetes" ? 14 : 44) + "px"; s.style.top = y + (Math.random() - .5) * 12 + "px"; s.style.animationDelay = i * .1 + "s"; el.append(s); setTimeout(() => s.remove(), 1600); }
    },
    getar(st) { const i = ST.get(st)?.d; if (!i) return; i.classList.remove("kj-getar"); void i.offsetWidth; i.classList.add("kj-getar"); },
    async gosok(ikon, st) {
      const [x, y] = piksel(st), s = document.createElement("span"); s.className = "kj-brg"; s.textContent = ikon; s.style.left = x + "px"; s.style.top = y + 14 + "px"; el.append(s);
      s.animate?.([{ marginLeft: "-26px" }, { marginLeft: "26px" }, { marginLeft: "-26px" }], { duration: 420, iterations: 2 }); await jeda(880); s.remove();
    },
    async lipat(st) { const b = ST.get(st)?.d.querySelector("b"); b?.animate?.([{ transform: "translateX(-50%) scale(1,1)" }, { transform: "translateX(-50%) scale(.15,1)" }, { transform: "translateX(-50%) scale(1,.55)" }, { transform: "translateX(-50%) scale(1,1)" }], { duration: 900 }); await jeda(920); },
    async pakai(kar) { const o = ORG.get("aku"); if (!o) return; P.efek("bintang", "aku"); o.d.firstElementChild.innerHTML = gambarOrang(kar); await jeda(500); P.efek("bintang", "aku"); },
    cuaca(c) { el.querySelector(".kj-cuaca")?.remove(); if (!c) return; const d = document.createElement("div"); d.className = "kj-cuaca " + c; if (c !== "subuh") d.innerHTML = Array.from({ length: 30 }, () => `<i style="left:${Math.random() * 100}%;animation-delay:${-Math.random() * 3}s"></i>`).join(""); el.append(d); },
    tutup() { hidup = false; el.remove(); },
  };
  P.siap = P.orang("aku", pemain, null);
  return P;
}
