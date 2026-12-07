/* Perf: jeda semua animasi (CSS + SMIL SVG) saat tab tersembunyi atau sedang scroll, lanjut otomatis setelah berhenti.
   Di Shop animasi sudah dimatikan permanen (lihat CSS body:has(.shop-layout)), jadi tidak dilanjutkan di sana. */
(function () {
  "use strict";
  var root = document.documentElement, scrolling = false, hidden = false, st = 0;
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
  // scroll: jeda segera, lanjut 180ms setelah scroll berhenti
  window.addEventListener("scroll", function () {
    if (!scrolling) { scrolling = true; apply(); }
    clearTimeout(st); st = setTimeout(function () { scrolling = false; apply(); }, 180);
  }, { passive: true, capture: true });
  document.addEventListener("visibilitychange", function () { hidden = document.hidden; apply(); });
  // pengguna dengan "kurangi gerakan": biarkan CSS/OS yang mengatur
})();
