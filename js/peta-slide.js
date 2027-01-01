/* Slide peta Shirose Tokyo yang bergeser ke kiri, dipakai sebagai latar: halaman login dari /dunia (login-peta.js)
 * dan layar "Menyiapkan…" saat masuk/pindah tempat di Dunia (dunia.js). pasangSlide(el, ms) mengembalikan fungsi berhenti. */
import { SLIDE } from "./dunia-demo.js?v=20270113b";

const CSS = `.ps-bg{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.ps-bg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.1s cubic-bezier(.6,0,.2,1)}
.ps-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(16,28,44,.35),rgba(16,28,44,.8))}
.ps-bg p{position:absolute;left:0;right:0;bottom:14px;z-index:1;margin:0;text-align:center;color:#e3f3ff;font-size:13px;letter-spacing:.04em;text-shadow:0 1px 4px #000}
@media (prefers-reduced-motion:reduce){.ps-bg img{transition:none}}`;

export function pasangSlide(el, ms = 4000, mulai = Math.floor(Math.random() * SLIDE.length)) {
  if (!document.getElementById("ps-css")) { const st = document.createElement("style"); st.id = "ps-css"; st.textContent = CSS; document.head.append(st); }
  const bg = document.createElement("div"); bg.className = "ps-bg"; bg.setAttribute("aria-hidden", "true");
  bg.innerHTML = `<img alt=""/><img alt="" style="transform:translateX(100%)"/><p></p>`;
  el.prepend(bg);
  const [a, b] = bg.querySelectorAll("img"), cap = bg.querySelector("p");
  const pelan = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = mulai % SLIDE.length, kini = a, nanti = b;
  kini.src = SLIDE[i].src; cap.textContent = SLIDE[i].label;
  nanti.src = SLIDE[(i + 1) % SLIDE.length].src;
  const geser = () => {
    i = (i + 1) % SLIDE.length;
    if (pelan) { kini.src = SLIDE[i].src; cap.textContent = SLIDE[i].label; return; }
    nanti.style.transition = "none"; nanti.style.transform = "translateX(100%)"; nanti.src = SLIDE[i].src;
    void nanti.offsetWidth;   // mulai dari kanan sebelum transisi
    nanti.style.transition = ""; nanti.style.transform = "translateX(0)"; kini.style.transform = "translateX(-100%)";
    cap.textContent = SLIDE[i].label;
    [kini, nanti] = [nanti, kini];
    new Image().src = SLIDE[(i + 1) % SLIDE.length].src;   // muat peta berikutnya lebih dulu
  };
  const t = setInterval(geser, ms);
  return () => { clearInterval(t); bg.remove(); };
}
