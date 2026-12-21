/* Langkah kaki sungguhan: bagian bawah badan (kaki + sepatu + celana) dibelah dua (kiri/kanan) dan masing-masing diayun dari pinggul. */
let _n = 0;
const NS = "http://www.w3.org/2000/svg";
export function pasangKaki(root) {
  if (!root) return;
  root.querySelectorAll(".dn-av svg,.du-av svg").forEach(svg => {
    if (svg.dataset.kk) return; svg.dataset.kk = "1";
    const low = svg.querySelector('[data-slot="lower"]'); if (!low || !low.parentNode) return;
    const id = "kk" + (++_n), par = low.parentNode;
    const defs = document.createElementNS(NS, "defs");
    defs.innerHTML = `<clipPath id="${id}l"><rect x="-300" y="-300" width="500.6" height="1200"/></clipPath><clipPath id="${id}r"><rect x="199.4" y="-300" width="500" height="1200"/></clipPath>`;
    const mk = (sisi) => { const g = document.createElementNS(NS, "g"); g.setAttribute("class", "kk kk-" + sisi); g.setAttribute("clip-path", `url(#${id}${sisi})`); return g; };
    const gl = mk("l"), gr = mk("r");
    par.insertBefore(defs, low); par.insertBefore(gl, low); par.insertBefore(gr, low);
    gr.appendChild(low.cloneNode(true)); gl.appendChild(low);
    // tangan (tanpa senjata): tiap lengan dibungkus supaya bisa berayun berlawanan dengan kaki / meninju. Dengan senjata, lengan tetap memegang senjata.
    const tg = svg.querySelector('[data-slot="item_tangan"]');
    if (tg && tg.children.length === 6) {
      const k = [...tg.children];
      [["l", k.slice(0, 3)], ["r", k.slice(3)]].forEach(([s, el]) => { const g = document.createElementNS(NS, "g"); g.setAttribute("class", "ar ar-" + s); tg.insertBefore(g, el[0]); el.forEach(e => g.appendChild(e)); });
    }
  });
}
