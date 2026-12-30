/* DUNIA — pindah tempat: beberapa detik di dalam kereta / bus, kota lewat di luar jendela (video dari tools/dunia-kyoto/perjalanan.py).
 * Ketuk untuk melewati. Kalau video tidak bisa diputar, gambar diamnya yang tampil. */
const ASET = new URL("../assets/dunia/perjalanan/", import.meta.url).href;
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CSS = `#dn-jalan{position:fixed;inset:0;z-index:2100;background:#101827;cursor:pointer;animation:dnj-masuk .25s ease both}
#dn-jalan video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
#dn-jalan.kereta video{animation:dnj-goyang 1.1s ease-in-out infinite alternate}
#dn-jalan.bus video{animation:dnj-goyang .7s ease-in-out infinite alternate}
#dn-jalan p{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(18px + env(safe-area-inset-bottom));margin:0;width:max-content;max-width:92%;text-align:center;color:#fff;background:#0b1f42dd;border:2px solid #7db7ff;border-radius:14px;padding:9px 18px}
#dn-jalan p b{display:block;font-size:17px}#dn-jalan p small{color:#cfe4ff}
@keyframes dnj-masuk{from{opacity:0}}
@keyframes dnj-goyang{from{transform:scale(1.02) translateY(-2px)}to{transform:scale(1.02) translateY(2px)}}
@media (prefers-reduced-motion:reduce){#dn-jalan video{animation:none!important}}`;

/** moda: "kereta" | "bus"; selesai() dipanggil sekali, sesudah lama ms atau saat diketuk */
export function perjalanan({ moda = "kereta", tujuan = "", lama = 3600, selesai }) {
  if (!document.getElementById("dnj-css")) document.head.insertAdjacentHTML("beforeend", `<style id="dnj-css">${CSS}</style>`);
  document.getElementById("dn-jalan")?.remove();
  const jam = new Date().getHours(), waktu = jam >= 6 && jam < 18 ? "siang" : "malam", nama = `${ASET}${moda}-${waktu}`;
  const diam = matchMedia("(prefers-reduced-motion:reduce)").matches;
  document.body.insertAdjacentHTML("beforeend", `<div id="dn-jalan" class="${moda}" role="status"><video muted playsinline loop preload="auto" poster="${nama}.webp"${diam ? "" : " autoplay"} src="${nama}.mp4"></video>
    <p><b lang="ja">次は ${esc(tujuan)}</b><small>Naik ${moda} · ketuk untuk melewati</small></p></div>`);
  const el = document.getElementById("dn-jalan"), v = el.querySelector("video");
  if (!diam) v.play?.()?.catch(() => {});
  window.Musik?.sfx(moda, .8);
  let sudah = false;
  const tutup = () => { if (sudah) return; sudah = true; clearTimeout(jamTutup); v.pause(); el.remove(); selesai?.(); };
  const jamTutup = setTimeout(tutup, diam ? 1200 : lama);
  el.addEventListener("click", tutup);
  return tutup;
}
