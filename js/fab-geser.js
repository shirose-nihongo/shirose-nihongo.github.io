/* Tombol melayang ← / 🏠 (#fab-nav): bisa digeser, dan diseret ke ✕ di tengah layar untuk disembunyikan.
 * Dipanggil lagi lewat menu "Ganti tema" → "Tampilkan tombol ← 🏠". Posisi & status disimpan di localStorage. */
(function () {
  var KP = "shirose-fab-pos", KO = "shirose-fab-off";
  var lsGet = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var lsSet = function (k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} };
  var css = document.createElement("style");
  css.textContent = ".fab-nav.fab-off{display:none!important}.fab-nav{touch-action:none}.fab-nav.fab-drag{transition:none;opacity:.9}" +
    "#fab-x{position:fixed;left:50%;top:50%;width:76px;height:76px;margin:-38px 0 0 -38px;border-radius:50%;z-index:9500;display:none;align-items:center;justify-content:center;font-size:34px;font-weight:800;color:#fff;background:rgba(200,50,90,.85);border:3px dashed #fff;box-shadow:0 0 0 6px rgba(0,0,0,.25);pointer-events:none;transition:transform .12s}" +
    "#fab-x.on{display:flex}#fab-x.dekat{transform:scale(1.25);background:#e0244f}";
  document.head.appendChild(css);

  function init() {
    var nav = document.getElementById("fab-nav"); if (!nav) return;
    var x = document.createElement("div"); x.id = "fab-x"; x.textContent = "✕"; document.body.appendChild(x);

    function terapkan() { nav.classList.toggle("fab-off", lsGet(KO) === "1"); }
    function taruh(l, t) {   // jaga tetap di dalam layar
      var w = nav.offsetWidth, h = nav.offsetHeight;
      l = Math.max(6, Math.min(innerWidth - w - 6, l)); t = Math.max(6, Math.min(innerHeight - h - 6, t));
      nav.style.left = l + "px"; nav.style.top = t + "px"; nav.style.right = "auto"; nav.style.bottom = "auto";
      return [l, t];
    }
    function pulihkan() { var p = lsGet(KP); if (!p) return; try { p = JSON.parse(p); taruh(p[0], p[1]); } catch (e) {} }

    var st = null, geser = false;
    var dekatX = function (cx, cy) { return Math.hypot(cx - innerWidth / 2, cy - innerHeight / 2) < 60; };
    nav.addEventListener("pointerdown", function (e) {
      var r = nav.getBoundingClientRect();
      st = { id: e.pointerId, sx: e.clientX, sy: e.clientY, l: r.left, t: r.top }; geser = false;
    });
    addEventListener("pointermove", function (e) {   // di window: pointer mouse bisa keluar dari tombol sebelum seretan terdeteksi
      if (!st || e.pointerId !== st.id) return;
      var dx = e.clientX - st.sx, dy = e.clientY - st.sy;
      if (!geser && Math.hypot(dx, dy) < 7) return;
      if (!geser) { geser = true; nav.classList.add("fab-drag"); x.classList.add("on"); }
      taruh(st.l + dx, st.t + dy);
      x.classList.toggle("dekat", dekatX(e.clientX, e.clientY));
    });
    function selesai(e) {
      if (!st || e.pointerId !== st.id) return;
      var tarik = geser; st = null;
      nav.classList.remove("fab-drag"); x.classList.remove("on", "dekat");
      if (!tarik) return;
      if (dekatX(e.clientX, e.clientY)) { lsSet(KO, "1"); terapkan(); if (window.toast) window.toast("Tombol ← 🏠 disembunyikan. Panggil lagi lewat menu Ganti tema."); }
      else { var r = nav.getBoundingClientRect(); lsSet(KP, JSON.stringify([Math.round(r.left), Math.round(r.top)])); }
    }
    addEventListener("pointerup", selesai); addEventListener("pointercancel", selesai);
    nav.addEventListener("click", function (e) { if (geser) { e.stopPropagation(); e.preventDefault(); geser = false; } }, true);   // seretan bukan ketukan
    addEventListener("resize", function () { if (nav.style.left) { var r = nav.getBoundingClientRect(); taruh(r.left, r.top); } });

    // tombol pemanggil di menu "Ganti tema"
    function pasangMenu() {
      var m = document.getElementById("th-menu"); if (!m || document.getElementById("th-fab")) return !!m;
      var b = document.createElement("button"); b.id = "th-fab"; b.className = "th-anim";
      var label = function () { b.textContent = lsGet(KO) === "1" ? "👆 Tampilkan tombol ← 🏠" : "🙈 Sembunyikan tombol ← 🏠"; };
      label(); m.appendChild(b);
      b.addEventListener("click", function (e) {
        e.stopPropagation();   // jangan sampai ditangani sebagai pilihan tema
        if (lsGet(KO) === "1") { lsSet(KO, null); lsSet(KP, null); nav.style.left = nav.style.top = nav.style.right = nav.style.bottom = ""; }   // kembali ke posisi awal
        else lsSet(KO, "1");
        terapkan(); label(); m.classList.remove("open");
      });
      var tb = document.getElementById("th-btn"); if (tb) tb.addEventListener("click", label);
      return true;
    }
    if (!pasangMenu()) { var n = 0, iv = setInterval(function () { if (pasangMenu() || ++n > 40) clearInterval(iv); }, 500); }
    terapkan(); pulihkan();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
