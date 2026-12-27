/* Latar halaman login untuk yang datang dari /dunia: peta Shirose Tokyo bergeser ke peta berikutnya tiap beberapa detik.
 * Login-nya tetap yang sama (index.html renderLogin); modul ini hanya menambah lapisan di belakangnya. */
import { SLIDE } from "./dunia-demo.js?v=20261227w";

const CSS = `html.lp-on{background:#18283a}html.lp-on body{background:transparent!important}
#lp-bg{position:fixed;inset:0;z-index:-1;overflow:hidden;background:#18283a}
#lp-bg img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform 1.2s cubic-bezier(.6,0,.2,1)}
#lp-bg::after{content:"";position:absolute;inset:0;background:linear-gradient(to bottom,rgba(16,28,44,.35),rgba(16,28,44,.8))}
#lp-bg p{position:absolute;left:0;right:0;bottom:14px;z-index:1;text-align:center;color:#e3f3ff;font-size:13px;letter-spacing:.04em;text-shadow:0 1px 4px #000}
html.lp-on .auth-card{background:rgba(24,40,58,.84);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-color:#9bd7ff;box-shadow:0 20px 60px rgba(155,215,255,.3)}
@media (prefers-reduced-motion:reduce){#lp-bg img{transition:opacity .6s}}`;
let timer = 0;

export function latarPeta(on) {
  const ada = document.getElementById("lp-bg");
  if (!on) { clearInterval(timer); timer = 0; if (ada) ada.remove(); document.documentElement.classList.remove("lp-on"); return; }
  if (ada) return;
  if (!document.getElementById("lp-css")) { const st = document.createElement("style"); st.id = "lp-css"; st.textContent = CSS; document.head.append(st); }
  document.documentElement.classList.add("lp-on");
  const bg = document.createElement("div"); bg.id = "lp-bg"; bg.setAttribute("aria-hidden", "true");
  bg.innerHTML = `<img alt=""/><img alt="" style="transform:translateX(100%)"/><p></p>`;
  document.body.prepend(bg);
  const [a, b] = bg.querySelectorAll("img"), cap = bg.querySelector("p");
  const pelan = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let i = 0, kini = a, nanti = b;
  kini.src = SLIDE[0].src; cap.textContent = SLIDE[0].label;
  nanti.src = SLIDE[1].src;
  const geser = () => {
    i = (i + 1) % SLIDE.length;
    if (pelan) { kini.src = SLIDE[i].src; cap.textContent = SLIDE[i].label; return; }
    nanti.style.transition = "none"; nanti.style.transform = "translateX(100%)"; nanti.src = SLIDE[i].src;
    void nanti.offsetWidth;   // mulai dari kanan sebelum transisi
    nanti.style.transition = ""; nanti.style.transform = "translateX(0)"; kini.style.transform = "translateX(-100%)";
    cap.textContent = SLIDE[i].label;
    [kini, nanti] = [nanti, kini];
    const pre = new Image(); pre.src = SLIDE[(i + 1) % SLIDE.length].src;   // muat peta berikutnya lebih dulu
  };
  timer = setInterval(geser, 4000);
}
