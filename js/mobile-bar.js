/* HP (≤560px): Ganti tema, Font, dan Simpan dikumpulkan di satu tombol "⚙ Pengaturan".
   Tombol aslinya tidak dipindah (skrip lain masih menempel padanya); di HP hanya disembunyikan lewat CSS
   dan tombol di panel ini meneruskan klik ke tombol aslinya, sehingga menu tema/font/simpan tetap sama. */
(function () {
  "use strict";
  var ITEMS = [["fn-btn", "あ Font"], ["sv-btn", "💾 Simpan"], ["__fitur", "✨ Fitur"], ["__saran", "💬 Kotak Saran"], ["__teman", "🙂 Teman belajar"], ["__musik", "🎵 Musik"], ["__sswaa", "Aa Ukuran & tampilan tulisan SSW"]];
  // Teman belajar (karakter siswa): tampil / sembunyi dari pengaturan
  function temanOff() { try { return !!(window.Chibi && window.Chibi.chibiOff()); } catch (e) { return false; } }
  function temanLabel() { return temanOff() ? "🙂 Munculkan teman belajar" : "🙈 Sembunyikan teman belajar"; }
  function temanToggle() { try { if (window.Chibi) window.Chibi.chibiToggle(); } catch (e) {} var t = document.getElementById("teman-btn"); if (t) t.textContent = temanOff() ? "🙂 Teman" : "🙈 Teman"; }

  // Musik: saklar nyala/mati global (disimpan di shirose-musik, sama dengan pengaturan di Kerajaan & Ruang Game)
  function musikOn() { try { if (window.Musik) return window.Musik.aktif(); return (JSON.parse(localStorage.getItem("shirose-musik") || "{}")).aktif !== false; } catch (e) { return true; } }
  function musikLabel() { return musikOn() ? "🎵 Musik: nyala" : "🔇 Musik: mati"; }
  function musikSync() { var t = document.getElementById("musik-btn"); if (t) t.textContent = musikOn() ? "🎵 Musik" : "🔇 Musik"; var p = document.querySelector('[data-t="__musik"]'); if (p) p.textContent = musikLabel(); }
  function musikMenu(m) {
    var M = window.Musik, on = musikOn(), kini = M && M.lagu();
    m.innerHTML = "";
    function baris(teks, aktif, klik) { var b = document.createElement("button"); b.type = "button"; b.textContent = teks; b.classList.toggle("on", aktif); b.setAttribute("aria-pressed", aktif); b.addEventListener("click", function () { klik(); musikSync(); musikMenu(m); }); m.appendChild(b); }
    baris(on ? "🔇 Matikan musik" : "🎵 Nyalakan musik", false, musikToggle);
    if (!M || /^#\/?dunia/.test(location.hash)) return;   // di Dunia lagunya otomatis menurut tempat
    var j = document.createElement("small"); j.textContent = "Lagu lobby & belajar"; j.style.cssText = "display:block;padding:8px 12px 4px;color:var(--gray)"; m.appendChild(j);
    [{ id: null, nama: "🔀 Bergantian" }].concat(M.daftar).forEach(function (l) { baris(l.nama, on && l.id === kini, function () { M.setLagu(l.id); }); });
  }
  function musikToggle() {
    try { if (window.Musik) window.Musik.setAktif(!window.Musik.aktif()); else { var s = JSON.parse(localStorage.getItem("shirose-musik") || "{}"); s.aktif = s.aktif === false; localStorage.setItem("shirose-musik", JSON.stringify(s)); } } catch (e) {}
    musikSync();
  }
  window.__musikSync = musikSync;

  /* Fitur: penjelasan fitur (bergambar), 3 bagian JLPT / JFT / SSW. Tidak buka otomatis; hanya saat menu "Fitur" diketuk. */
  var FJ = [["silabus","Silabus harian","Jadwal belajar otomatis, per hari."],["flashcard","Flashcard (Hafalan)","Hafal kosakata dengan sistem ulang pintar (SRS)."],["buku","Materi interaktif","Buku scan asli + ringkasan + kuis per bab."],["soal","Soal & ujian","Soal per subbab, ujian penuh tiap level (JLPT Center)."],["bahasa","Dua bahasa","Indonesia ⇄ Jepang, ketuk kata untuk artinya."],["choukai","Choukai","Dengar audionya, jawab soalnya."],["kanji","Kanji","Lihat urutan goresan, lalu tulis."],["rangkuman","Rangkuman","Ringkasan belajar dan progresmu."],["kalender","Kalender","Pantau hari belajar dan target."],["peringkat","Peringkat","Bersaing sehat dengan siswa lain."],["shop","Shop","Beli item dan hiasan dengan poin."]];
  var FF = [["silabus","Silabus harian","Jadwal belajar JFT per hari, ikut urutan bab."],["buku","Materi per bab","Kurikulum 50 bab: kosakata, kanji, dan bunpou disajikan per bab."],["flashcard","Hafalan","Kosakata tiap bab dengan SRS."],["soal","Ujian per blok bab","Latihan soal per bab dengan pembahasan."],["jft-tryout","Tryout & simulasi","50 soal, 60 menit, 4 bagian termasuk listening. Skor tampil sebagai estimasi."],["rangkuman","Rangkuman","Progres dan nilai tryoutmu."],["kalender","Kalender","Pantau hari belajar."],["peringkat","Peringkat","Bandingkan skor dengan siswa lain."],["shop","Shop","Tukar poin dengan item."]];
  var FS = [["ssw-pulau","Pulau per bidang kerja","Pilih bidang (Kaigo, Pertanian, Konstruksi, dst), masuk gedung per bab."],["buku","Materi lengkap","Materi + ringkasan Jepang/Indonesia per bab."],["flashcard","Flashcard kosakata","Kosakata bidang kerja dengan audio."],["soal","Kuis & ujian simulasi","Kuis per bab dan ujian simulasi tokutei ginou."],["ssw-mensetsu","Mensetsu & Rirekisho","Latihan wawancara kerja + format riwayat hidup Jepang."],["rangkuman","Rangkuman","Ringkasan progres per bidang."],["kalender","Kalender","Pantau hari belajar."],["peringkat","Peringkat","Bersaing sehat dengan siswa lain."],["shop","Shop","Tukar poin dengan item."]];
  var PROG = [["jlpt","JLPT","N5–N1",FJ,"Belajar JLPT N5–N1: materi, hafalan, ujian, choukai, kanji."],["jft","JFT-Basic","A1–A2",FF,"Persiapan JFT-Basic dengan materi per bab dan tryout."],["ssw","SSW","Tokutei Ginou",FS,"Belajar per bidang kerja Tokutei Ginou. Tidak perlu memilih level JLPT."]];
  function curProg() {
    var r = String(window.__rute || "") + " " + String(location.hash || "");
    if (/ssw/i.test(r)) return "ssw"; if (/jft/i.test(r)) return "jft";
    try { var lv = (window.__level || ""); if (/^ir/.test(lv)) return "jft"; } catch (e) {}
    return "jlpt";
  }
  function noteCss() {
    if (document.getElementById("fnote-css")) return;
    var st = document.createElement("style"); st.id = "fnote-css";
    st.textContent = "#fnote{position:fixed;inset:0;z-index:2147483000;background:rgba(5,8,20,.72);display:flex;align-items:center;justify-content:center;padding:14px}"
    + "#fnote .fn-wrap{position:relative;width:min(440px,100%);max-height:92vh}"
    + "#fnote .fn-back{position:absolute;inset:6px -6px -6px 6px;background:#f3e7c2;border-radius:6px;transform:rotate(2.6deg);box-shadow:0 8px 24px rgba(0,0,0,.4)}"
    + "#fnote .fn-paper{position:relative;max-height:92vh;overflow:auto;background:#fffbea repeating-linear-gradient(transparent 0 27px,rgba(80,120,200,.13) 27px 28px);color:#2b2a33;border-radius:6px;padding:16px 16px 20px 22px;box-shadow:0 10px 30px rgba(0,0,0,.45);border-left:3px solid rgba(239,106,154,.55);-webkit-overflow-scrolling:touch}"
    + "#fnote h3{margin:0 30px 10px 0;font-size:18px;color:#b4235d}#fnote .fn-x{position:absolute;top:8px;right:8px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.08);font-size:18px;cursor:pointer;color:#333;z-index:2}"
    + "#fnote .fn-tabs{display:flex;gap:6px;margin:0 0 12px}#fnote .fn-tab{flex:1;min-height:54px;border:2px solid rgba(180,35,93,.25);border-radius:12px;background:#fff;color:#2b2a33;font:inherit;font-weight:800;font-size:14px;line-height:1.15;cursor:pointer;padding:6px 4px}#fnote .fn-tab small{display:block;font-weight:600;font-size:11px;opacity:.7}#fnote .fn-tab.on{background:linear-gradient(135deg,#f9a8d4,#ef6a9a);color:#fff;border-color:#ef6a9a}"
    + "#fnote .fn-sum{margin:0 0 14px;font-size:14px;line-height:1.4}"
    + "#fnote figure{margin:0 0 16px}#fnote img{width:100%;height:auto;display:block;border-radius:8px;border:1px solid rgba(0,0,0,.12);background:#fff}#fnote figcaption{margin-top:6px;font-size:14px;line-height:1.35}#fnote figcaption b{display:block;font-size:15px}";
    document.head.appendChild(st);
  }
  function openNote(tab) {
    noteCss(); var old = document.getElementById("fnote"); if (old) old.remove();
    var cur = tab || curProg();
    var o = document.createElement("div"); o.id = "fnote"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Fitur");
    o.innerHTML = '<div class="fn-wrap"><div class="fn-back"></div><div class="fn-paper"><button type="button" class="fn-x" aria-label="Tutup">✕</button><h3>✨ Fitur Shirose Nihongo</h3><div class="fn-tabs"></div><div class="fn-body"></div></div></div>';
    var tabs = o.querySelector(".fn-tabs"), body = o.querySelector(".fn-body"), paper = o.querySelector(".fn-paper");
    function show(k) {
      cur = k;
      Array.prototype.forEach.call(tabs.children, function (t) { t.classList.toggle("on", t.dataset.k === k); });
      var P = PROG.filter(function (x) { return x[0] === k; })[0];
      var h = '<p class="fn-sum">' + P[4] + '</p>';
      P[3].forEach(function (f) { h += '<figure><img src="./assets/landing/fitur-' + f[0] + '.webp" alt="' + f[1] + '" loading="lazy"/><figcaption><b>' + f[1] + '</b>' + f[2] + '</figcaption></figure>'; });
      body.innerHTML = h; paper.scrollTop = 0;
    }
    PROG.forEach(function (P) {
      var t = document.createElement("button"); t.type = "button"; t.className = "fn-tab"; t.dataset.k = P[0]; t.innerHTML = P[1] + "<small>" + P[2] + "</small>";
      t.addEventListener("click", function () { show(P[0]); }); tabs.appendChild(t);
    });
    show(cur);
    function shut() { o.remove(); document.removeEventListener("keydown", esc); }
    function esc(e) { if (e.key === "Escape") shut(); }
    o.addEventListener("click", function (e) { if (e.target === o || e.target.classList.contains("fn-x")) shut(); });
    document.addEventListener("keydown", esc);
    document.body.appendChild(o);
  }
  window.bukaFitur = openNote;
  function build() {
    var tr = document.querySelector(".topbar-right");
    if (!tr || document.getElementById("mset-btn")) return !!document.getElementById("mset-btn");
    var wrap = document.createElement("div"); wrap.className = "mset-wrap"; wrap.id = "mset";
    var btn = document.createElement("button"); btn.type = "button"; btn.id = "mset-btn"; btn.className = "th-btn mset-btn";
    btn.setAttribute("aria-haspopup", "true"); btn.setAttribute("aria-expanded", "false"); btn.title = "Pengaturan";
    btn.appendChild(document.createTextNode("⚙ ")); var tx = document.createElement("span"); tx.className = "mset-txt"; tx.textContent = "Pengaturan"; btn.appendChild(tx);
    var panel = document.createElement("div"); panel.className = "mset-panel"; panel.id = "mset-panel"; panel.setAttribute("role", "menu");
    noteCss();
    ITEMS.forEach(function (it) {
      var b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "menuitem"); b.textContent = it[1]; b.dataset.t = it[0];
      b.addEventListener("click", function (e) {
        e.stopPropagation(); close();
        if (it[0] === "__fitur") { openNote(); return; }
        if (it[0] === "__saran") { if (window.bukaSaran) window.bukaSaran(); return; }
        if (it[0] === "__teman") { temanToggle(); return; }
        if (it[0] === "__musik") { document.getElementById("musik-btn").click(); return; }
        if (it[0] === "__sswaa") { if (window.SSW && window.SSW.prefs) window.SSW.prefs(); return; }
        var real = document.getElementById(it[0]); if (real) real.click();
      });
      panel.appendChild(b);
    });
    function close() { panel.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    btn.addEventListener("click", function () {
      // tidak stopPropagation: klik ini ikut menutup menu tema/font yang sedang terbuka
      var open = !panel.classList.contains("open");
      ITEMS.forEach(function (it) { var b = panel.querySelector('[data-t="' + it[0] + '"]'); if (b) b.hidden = it[0] === "__sswaa" ? !(/ssw/i.test(location.hash) && window.SSW) : (it[0] === "__fitur" || it[0] === "__saran" || it[0] === "__teman" || it[0] === "__musik") ? false : !document.getElementById(it[0]); if (b && it[0] === "__teman") b.textContent = temanLabel(); if (b && it[0] === "__musik") b.textContent = musikLabel(); });
      panel.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    wrap.appendChild(btn); wrap.appendChild(panel);
    tr.insertBefore(wrap, tr.firstChild);
    if (!document.getElementById("saran-btn")) {   // desktop: tombol langsung di topbar
      var sb = document.createElement("button"); sb.type = "button"; sb.id = "saran-btn"; sb.className = "th-btn"; sb.title = "Kotak Saran"; sb.textContent = "💬 Saran";
      sb.addEventListener("click", function () { if (window.bukaSaran) window.bukaSaran(); });
      tr.insertBefore(sb, wrap.nextSibling);
    }
    if (!document.getElementById("teman-btn")) {   // desktop: tombol langsung di topbar
      var tb = document.createElement("button"); tb.type = "button"; tb.id = "teman-btn"; tb.className = "th-btn"; tb.title = "Tampilkan / sembunyikan teman belajar"; tb.textContent = temanOff() ? "🙂 Teman" : "🙈 Teman";
      tb.addEventListener("click", temanToggle);
      tr.insertBefore(tb, wrap.nextSibling);
    }
    if (!document.getElementById("musik-btn")) {   // desktop: tombol musik di samping Teman
      var mb = document.createElement("button"); mb.type = "button"; mb.id = "musik-btn"; mb.className = "th-btn"; mb.title = "Pilih lagu / matikan musik"; mb.setAttribute("aria-haspopup", "true"); mb.textContent = musikOn() ? "🎵 Musik" : "🔇 Musik";
      var mw = document.createElement("div"), mm = document.createElement("div"); mw.className = "th-wrap"; mm.className = "th-menu"; mm.id = "musik-menu"; mw.appendChild(mb); mw.appendChild(mm);
      mb.addEventListener("click", function () { musikMenu(mm); mm.classList.toggle("open"); });
      document.addEventListener("click", function (e) { if (!e.composedPath().includes(mw)) mm.classList.remove("open"); });
      document.addEventListener("keydown", function (e) { if (e.key === "Escape") mm.classList.remove("open"); });
      var tt = document.getElementById("teman-btn"); tr.insertBefore(mw, tt ? tt.nextSibling : wrap.nextSibling);
    }
    return true;
  }
  function tema() { var t = document.getElementById("th-btn"); if (t && window.matchMedia("(max-width:560px)").matches) { t.textContent = "Tema"; t.setAttribute("aria-label", "Ganti tema"); t.title = "Ganti tema"; } }
  tema(); setTimeout(tema, 800); setTimeout(tema, 2500);
  var n = 0, iv = setInterval(function () { if (build() || ++n > 40) clearInterval(iv); }, 150);
})();
