/* Perf: jeda semua animasi (CSS + SMIL SVG) saat tab tersembunyi, lanjut saat tab terlihat lagi.
   (Jeda saat scroll sengaja TIDAK dipakai: toggle class global memicu style recalc dan membuat scroll patah.)
   Di Shop animasi sudah dimatikan permanen (lihat CSS body:has(.shop-layout)), jadi tidak dilanjutkan di sana. */
(function () {
  "use strict";
  var root = document.documentElement, scrolling = false, hidden = false;
  var inShop = function () { return !!document.querySelector(".shop-layout"); };
  var smil = function (pause) {
    var list = document.querySelectorAll("svg");
    for (var i = 0; i < list.length; i++) { try { pause ? list[i].pauseAnimations() : ((list[i].__gov || list[i].__frozen) ? 0 : list[i].unpauseAnimations()); } catch (e) {} }
  };
  var apply = function () {
    var off = hidden || scrolling;
    root.classList.toggle("anim-off", off);
    if (off) smil(true); else if (!inShop()) smil(false);
  };
  /* Gubernur SMIL: SVG berat (karakter lobby, 100+ <animate>) di-update ~12x/detik, bukan 60x/detik.
     Animasi tetap tampil, tapi beban CPU turun jauh (HP kelas menengah tidak patah-patah). */
  var heavy = [];
  /* HP / layar sentuh: animasi karakter maks ~8 fps & ~12% CPU (desktop tetap ~12 fps & ~25%). */
  var LEMAH = (function () { try { var n = navigator; return matchMedia("(pointer: coarse)").matches || innerWidth < 820 || (n.hardwareConcurrency && n.hardwareConcurrency <= 4) || (n.deviceMemory && n.deviceMemory <= 4); } catch (e) { return false; } })();
  var scan = function () {
    heavy = [];
    var list = document.querySelectorAll("svg");
    for (var i = 0; i < list.length; i++) {
      var sv = list[i];
      if (sv.__frozen) continue;   // sengaja dibekukan (mis. teman belajar chibi di HP): jangan digerakkan lagi
      if (sv.__gov === undefined) sv.__gov = sv.querySelectorAll("animate,animateTransform,animateMotion").length > 12;
      if (sv.__gov) heavy.push(sv);
    }
  };
  setInterval(scan, 1200); setTimeout(scan, 300);
  /* Adaptif: ukur biaya satu langkah; jeda berikutnya = 4x biaya (maks ~25% CPU), minimal 83ms (12fps), maksimal 700ms. */
  var last = performance.now();
  var tick = function () {
    var t0 = performance.now(), wait = 83;
    if (!hidden && !inShop() && heavy.length) {
      var dt = (t0 - last) / 1000; last = t0;
      for (var i = 0; i < heavy.length; i++) {
        var sv = heavy[i]; if (!sv.isConnected || sv.__frozen) continue;
        try {
          var r = sv.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight) continue;       // di luar layar: tidak digerakkan
          if (!sv.__gp) { sv.pauseAnimations(); sv.__gp = 1; sv.__t = sv.getCurrentTime(); }
          sv.__t += dt; sv.setCurrentTime(sv.__t);
        } catch (e) {}
      }
      wait = Math.min(700, Math.max(LEMAH ? 125 : 83, (performance.now() - t0) * (LEMAH ? 8 : 4)));
    } else last = t0;
    setTimeout(tick, wait);
  };
  setTimeout(tick, 400);
  document.addEventListener("visibilitychange", function () { hidden = document.hidden; apply(); });
  // pengguna dengan "kurangi gerakan": biarkan CSS/OS yang mengatur
})();
