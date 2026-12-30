/* DUNIA — pindah tempat: beberapa detik di dalam kereta / bus, kota lewat di luar jendela (video dari tools/dunia-kyoto/perjalanan.py).
 * Ketuk untuk melewati. Kalau video tidak bisa diputar, gambar diamnya yang tampil. */
const ASET = new URL("../assets/dunia/perjalanan/", import.meta.url).href;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CSS = `#dn-jalan{position:fixed;inset:0;z-index:100000;background:#101827;cursor:pointer;animation:dnj-masuk .25s ease both}
#dn-jalan>div{position:absolute;left:50%;top:50%;width:max(100vw,177.78vh);width:max(100vw,177.78dvh);aspect-ratio:16/9;translate:-50% -50%}
#dn-jalan video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#dn-jalan .dnj-o{position:absolute;translate:-50% -91%;animation:dnj-masuk .3s ease both}
#dn-jalan .dnj-o::before{content:"";position:absolute;left:27%;right:27%;bottom:5%;height:8%;border-radius:50%;background:radial-gradient(#0008,#0000 70%)}
#dn-jalan .dnj-o canvas{position:relative;display:block;width:100%;height:100%;transform-origin:50% 91%;animation:dnj-imbang 1.3s ease-in-out infinite alternate}
#dn-jalan.malam canvas{filter:brightness(.88) saturate(.95)}
@keyframes dnj-imbang{from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}}
#dn-jalan.kereta video{animation:dnj-goyang 1.1s ease-in-out infinite alternate}
#dn-jalan.bus video{animation:dnj-goyang .7s ease-in-out infinite alternate}
#dn-jalan p{position:absolute;left:50%;transform:translateX(-50%);top:calc(18px + env(safe-area-inset-top));z-index:200;margin:0;width:max-content;max-width:92%;text-align:center;color:#fff;background:#0b1f42dd;border:2px solid #7db7ff;border-radius:14px;padding:9px 18px}
#dn-jalan p b{display:block;font-size:17px}#dn-jalan p small{color:#cfe4ff}
@keyframes dnj-masuk{from{opacity:0}}
@keyframes dnj-goyang{from{transform:scale(1.02) translateY(-2px)}to{transform:scale(1.02) translateY(2px)}}
@media (prefers-reduced-motion:reduce){#dn-jalan video,#dn-jalan canvas{animation:none!important}}`;

/* tempat berdiri di lorong: [x%, telapak kaki y%, tinggi%, arah hadap]; pertama = karakter siswa sendiri */
const TEMPAT = [[50.5, 99, 80, 0], [36.5, 96, 70, 7], [65, 96, 70, 1]];

/** penumpang(): karakter siswa sendiri lalu siswa lain (tanpa nama), boleh Promise. moda: "kereta" | "bus". mulai() dipanggil begitu adegan menutupi layar: tempat tujuan dimuat di baliknya.
 * Adegan tutup sesudah lama ms dan tempatnya siap (paling lama 12 detik), atau saat diketuk; lalu selesai(). */
export function perjalanan({ moda = "kereta", tujuan = "", lama = 3600, penumpang, mulai, selesai }) {
  if (!document.getElementById("dnj-css")) document.head.insertAdjacentHTML("beforeend", `<style id="dnj-css">${CSS}</style>`);
  document.getElementById("dn-jalan")?.remove();
  const jam = new Date().getHours(), waktu = jam >= 6 && jam < 18 ? "siang" : "malam", nama = `${ASET}${moda}-${waktu}`;
  const diam = matchMedia("(prefers-reduced-motion:reduce)").matches;
  document.body.insertAdjacentHTML("beforeend", `<div id="dn-jalan" class="${moda} ${waktu}" role="status"><div><video muted playsinline loop preload="auto" poster="${nama}.webp?v=20261230h"${diam ? "" : " autoplay"} src="${nama}.mp4?v=20261230h"></video></div>
    <p><b lang="ja">次は ${esc(tujuan)}</b><small>Naik ${moda} · ketuk untuk melewati</small></p></div>`);
  const el = document.getElementById("dn-jalan"), v = el.querySelector("video");
  if (!diam) v.play?.()?.catch(() => {});
  penumpang && Promise.all([import("./sprite-3d.js?v=20261230i"), penumpang()]).then(([{ potretDepan }, l]) => (l || []).filter(Boolean).slice(0, 3).forEach((k, i) => potretDepan(k, .62, TEMPAT[i][3]).then(c => {
    if (!el.isConnected) return; const [x, y, t] = TEMPAT[i], o = document.createElement("div"); o.className = "dnj-o"; c.className = ""; o.style.cssText = `left:${x}%;top:${y}%;height:${t}%;aspect-ratio:700/660;z-index:${Math.round(y)}`; c.style.animationDelay = `-${i * .5}s`; o.append(c); el.firstElementChild.append(o);
  }))).catch(() => {});   // tanpa WebGL / belum masuk akun: keretanya tetap jalan
  window.Musik?.sfx(moda, .8);
  let sudah = false;
  const tutup = () => { if (sudah) return; sudah = true; clearInterval(jam2); v.pause(); el.remove(); selesai?.(); };
  const t0 = performance.now(), jam2 = setInterval(() => { const t = performance.now() - t0; if (t > (diam ? 1200 : lama) && (t > 12000 || !document.querySelector(".dn-muat:not(.selesai)"))) tutup(); }, 100);
  setTimeout(() => mulai?.(), 60);   // sesudah adegannya tergambar
  el.addEventListener("click", tutup);
  return tutup;
}
