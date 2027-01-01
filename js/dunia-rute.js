/* DUNIA — zoom & geser peta kecil di pojok: cubit, roda mouse, atau tombol. */

/** tombol zoom untuk peta mana saja (dipasang oleh pasangZoom) */
export const TOMBOL_ZOOM = `<div class="dn-zm"><button type="button" data-z="+" aria-label="Perbesar peta">+</button><button type="button" data-z="-" aria-label="Perkecil peta">−</button><button type="button" data-z="0" aria-label="Lihat seluruh peta">⤢</button></div>`;

/** zoom peta: box = wadah yang bisa digulir, isi() = gambar peta (punya data-r = lebar/tinggi dan aspect-ratio).
 *  z = 1 berarti seluruh peta pas satu layar; perbesar dengan cubit dua jari, roda mouse / trackpad, atau tombol.
 *  Geser dengan jari (bawaan browser) atau tarik dengan mouse. Ujung geseran/cubitan tidak dihitung sebagai ketukan. */
export function pasangZoom(box, isi, tombol, saatZoom, maks = 5, boleh = () => true) {
  let z = 1, gerak = 0;
  const ambil = typeof isi === "function" ? isi : () => isi;
  const pas = () => Math.min(box.clientWidth, box.clientHeight * +ambil().dataset.r);
  const atur = (nz, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => {
    const p = ambil(); if (!p || !box.isConnected || !boleh()) return;
    nz = Math.max(1, Math.min(maks, nz));
    const k = box.getBoundingClientRect(), b = p.getBoundingClientRect();
    const fx = b.width ? (k.left + cx - b.left) / b.width : .5, fy = b.height ? (k.top + cy - b.top) / b.height : .5;   // titik di bawah jari/kursor tetap di tempatnya
    z = nz; const lebar = pas() * z; p.style.width = lebar + "px";
    const b2 = p.getBoundingClientRect();
    box.scrollLeft += b2.left + fx * b2.width - (k.left + cx); box.scrollTop += b2.top + fy * b2.height - (k.top + cy);
    saatZoom?.(z, lebar);
  };
  const xy = (e) => { const k = box.getBoundingClientRect(); return [e.clientX - k.left, e.clientY - k.top]; };
  box.addEventListener("wheel", (e) => { if (!boleh()) return; e.preventDefault(); atur(z * Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0015)), ...xy(e)); }, { passive: false });
  let cubit = null;
  const dua = (t) => { const [a, b] = t; return { d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 }; };
  box.addEventListener("touchstart", (e) => { if (e.touches.length === 2 && boleh()) { const c = dua(e.touches); cubit = { d: c.d, z }; } }, { passive: true });
  box.addEventListener("touchmove", (e) => {
    if (!cubit || e.touches.length !== 2) return;
    e.preventDefault(); gerak = performance.now();
    const c = dua(e.touches); atur(cubit.z * c.d / cubit.d, ...xy(c));
  }, { passive: false });
  box.addEventListener("touchend", (e) => { if (e.touches.length < 2) cubit = null; });
  box.addEventListener("gesturestart", (e) => { if (boleh()) e.preventDefault(); });   // iPhone: jangan perbesar seluruh halaman
  let tarik = null;
  box.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse" && e.button === 0 && boleh()) tarik = { x: e.clientX, y: e.clientY, l: box.scrollLeft, t: box.scrollTop, jalan: false }; });
  box.addEventListener("pointermove", (e) => {
    if (!tarik) return; const dx = e.clientX - tarik.x, dy = e.clientY - tarik.y;
    if (!tarik.jalan && Math.hypot(dx, dy) < 6) return;
    tarik.jalan = true; gerak = performance.now(); box.classList.add("tarik"); box.scrollLeft = tarik.l - dx; box.scrollTop = tarik.t - dy;
  });
  const lepas = () => { tarik = null; box.classList.remove("tarik"); };
  box.addEventListener("pointerup", lepas); box.addEventListener("pointerleave", lepas);
  box.addEventListener("click", (e) => { if (boleh() && performance.now() - gerak < 350 && !e.target.closest(".dn-zm")) { e.stopPropagation(); e.preventDefault(); } }, true);   // ujung geseran bukan ketukan
  tombol?.querySelectorAll("button").forEach(b => { b.onclick = (e) => { e.stopPropagation(); const d = b.dataset.z; atur(d === "0" ? 1 : z * (d === "+" ? 1.6 : 1 / 1.6)); }; });
  const ubah = () => { if (!box.isConnected) return removeEventListener("resize", ubah); if (ambil()?.offsetParent && boleh()) atur(z); };
  addEventListener("resize", ubah);
  return { atur, z: () => z };
}
