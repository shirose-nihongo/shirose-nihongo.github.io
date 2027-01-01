/* Latar halaman login untuk yang datang dari /dunia: peta Shirose Tokyo bergeser ke peta berikutnya tiap beberapa detik.
 * Login-nya tetap yang sama (index.html renderLogin); modul ini hanya menambah lapisan di belakangnya. */
import { pasangSlide } from "./peta-slide.js?v=20270113b";

const CSS = `html.lp-on{background:#18283a;--pink:#4aa3df;--pink-light:#9bd7ff;--pink-dark:#2f7fb8}   /* tema salju: mawar & tombol biru */
html.lp-on body{background:transparent!important}
#lp-bg{position:fixed;inset:0;z-index:-1;background:#18283a}
html.lp-on .auth-card{background:rgba(24,40,58,.84);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-color:#9bd7ff;box-shadow:0 20px 60px rgba(155,215,255,.3)}`;
let berhenti = null;

export function latarPeta(on) {
  const ada = document.getElementById("lp-bg");
  if (!on) { if (berhenti) berhenti(); berhenti = null; if (ada) ada.remove(); document.documentElement.classList.remove("lp-on"); return; }
  if (ada) return;
  if (!document.getElementById("lp-css")) { const st = document.createElement("style"); st.id = "lp-css"; st.textContent = CSS; document.head.append(st); }
  document.documentElement.classList.add("lp-on");
  const bg = document.createElement("div"); bg.id = "lp-bg"; document.body.prepend(bg);
  berhenti = pasangSlide(bg, 4000, 0);
}
