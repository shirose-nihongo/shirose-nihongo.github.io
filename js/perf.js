/* Perf: jeda semua animasi (CSS + SMIL SVG) saat tab tersembunyi, lanjut saat tab terlihat lagi.
   (Jeda saat scroll sengaja TIDAK dipakai: toggle class global memicu style recalc dan membuat scroll patah.)
   Di Shop animasi sudah dimatikan permanen (lihat CSS body:has(.shop-layout)), jadi tidak dilanjutkan di sana. */
(function () {
  "use strict";
  var root = document.documentElement, scrolling = false, hidden = false;
  var inShop = function () { return !!document.querySelector(".shop-layout"); };
  var smil = function (pause) {
    var list = document.querySelectorAll("svg");
    for (var i = 0; i < list.length; i++) { try { pause ? list[i].pauseAnimations() : list[i].unpauseAnimations(); } catch (e) {} }
  };
  var apply = function () {
    var off = hidden || scrolling;
    root.classList.toggle("anim-off", off);
    if (off) smil(true); else if (!inShop()) smil(false);
  };
  document.addEventListener("visibilitychange", function () { hidden = document.hidden; apply(); });
  // pengguna dengan "kurangi gerakan": biarkan CSS/OS yang mengatur
})();
