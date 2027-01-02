/* Dashboard guru: tab Membership — kode unik, daftar membership, perpanjang / aktifkan lagi.
   Tidak menambah read: daftar siswa dipakai ulang dari state.siswaList; kode dibaca hanya saat tombol "Muat kode" ditekan. */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const LV = ["n5", "n4", "n3", "n2", "n1"];
let FBm = null, CTX = null, FILTER = "semua", KODE_BARU = [], KODE_BEBAS = null, PK_UID = null, PK_CARI = "";
const fmtTgl = (t) => new Date(t).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
function sisaTeks(s) {
  const x = FBm.memberSisaMs(s);
  if (x === null) return s.memberPaket === "permanen" ? "♾️ Permanen" : "Tanpa batas";
  if (x <= 0) return "⛔ Habis " + fmtTgl(s.memberSampai);
  const h = Math.ceil(x / 86400000);
  return (h <= 7 ? "⚠️ " : "✅ ") + h + " hari lagi (s/d " + fmtTgl(s.memberSampai) + ")";
}
/* Tanggal berakhir tiap paket (siswa.aksesSampai, js/akses-paket.js). */
function paketTeks(s) {
  const nama = (k) => k === "jft" ? "JFT" : k.startsWith("ssw_") ? "SSW " + (((window.__mbBidang || []).find((b) => b.slug === k.slice(4)) || {}).nama || k.slice(4)) : k.toUpperCase();
  let as = s.aksesSampai || {}; const t0 = Number(s.memberSampai) || 0;
  if (!Object.keys(as).length && t0 > Date.now()) {   // akun bertanggal satu: tiap paket terbuka ditampilkan sendiri
    as = {}; LV.forEach((l) => { if ((s.aksesLevel || {})[l] === true) as[l] = t0; });
    if (s.aksesJft === true) as.jft = t0;
    Object.entries(s.aksesSswBidang || {}).forEach(([k, v]) => { if (v === true) as["ssw_" + k] = t0; });
  }
  return Object.entries(as).filter(([, t]) => Number(t) > Date.now()).sort((a, b) => a[1] - b[1]).map(([k, t]) => esc(nama(k)) + " s/d " + fmtTgl(t)).join(" · ");
}
function kelompok(s) {
  if ((s.role || "student") !== "student") return null;
  const x = FBm.memberSisaMs(s);
  if (x !== null && x <= 0) return "habis";
  if (s.status === "nonaktif") return "nonaktif";
  if (x !== null && x <= 7 * 86400000) return "hampir";
  if (x !== null) return "aktif";
  if (s.memberPaket === "permanen") return "permanen";
  return null;
}
export async function renderMemberTab(FB, ctx, bidang) {
  FBm = FB; CTX = ctx; window.__mbBidang = bidang || [];
  const st = window.state;
  if (!st.siswaList || !st.siswaList.length) { try { st.siswaList = await FB.listSiswa(); } catch (e) {} }
  const list = (st.siswaList || []).map((s) => ({ s, k: kelompok(s) })).filter((o) => o.k);
  const cnt = (k) => list.filter((o) => o.k === k).length;
  const rows = list.filter((o) => FILTER === "semua" || o.k === FILTER).sort((a, b) => (Number(a.s.memberSampai) || 9e15) - (Number(b.s.memberSampai) || 9e15));
  const chip = (k, l) => `<button type="button" class="chip btn-chip ${FILTER === k ? "on" : ""}" onclick="mbFilter('${k}')">${l}</button>`;
  return `
  <div class="panel">
    <h2>🎟️ Membership</h2>
    <p style="color:var(--gray);font-size:13px">Buat kode unik untuk siswa yang membeli membership. Siswa mendaftar sendiri (email &amp; password pilihannya) dengan kode itu. Kelas otomatis jadi "Membership &lt;bulan&gt; &lt;tahun&gt;". Setelah masa habis akun otomatis tertutup, progres tetap tersimpan, dan bisa diaktifkan lagi dengan kode baru atau tombol perpanjang di bawah.</p>
    <details open style="margin:12px 0;padding:12px;border:1px solid var(--pink);border-radius:10px">
      <summary style="cursor:pointer;font-weight:700;color:var(--pink)">➕ Buat kode unik</summary>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px;margin-top:10px">
        <select id="mb-paket"><option value="1">Durasi: 1 bulan</option><option value="3">Durasi: 3 bulan</option><option value="12">Durasi: 1 tahun</option></select>
        <input type="number" id="mb-jml" min="1" max="20" value="1" placeholder="Jumlah kode (maks 20)"/>
        <input type="text" id="mb-cat" maxlength="60" placeholder="Catatan (mis. nama pembeli)"/>
      </div>
      <div class="ba-sec"><b>Akses JLPT</b></div>
      <div class="ba-row">${LV.map((l) => `<label><input type="checkbox" class="mb-lv" data-l="${l}"/> ${l.toUpperCase()}</label>`).join("")}</div>
      <div class="ba-sec"><b>Akses JFT &amp; SSW</b></div>
      <div class="ba-row"><label><input type="checkbox" id="mb-jft"/> JFT-Basic</label>
        <label><input type="radio" name="mb-ssw" value="tidak" checked onchange="mbSsw(this.value)"/> Tanpa SSW</label>
        <label><input type="radio" name="mb-ssw" value="semua" onchange="mbSsw(this.value)"/> Semua bidang SSW</label>
        <label><input type="radio" name="mb-ssw" value="pilih" onchange="mbSsw(this.value)"/> Pilih bidang…</label></div>
      <div id="mb-ssw-box" style="display:none;margin-top:6px;display:none;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:4px 12px;max-height:220px;overflow:auto;padding:8px;border:1px solid var(--border,#334);border-radius:8px;font-size:13px">
        ${(bidang || []).map((b) => `<label><input type="checkbox" class="mb-sb" data-slug="${esc(b.slug)}"/> ${esc((b.nama || b.slug) + (b.jp ? " · " + b.jp : ""))}</label>`).join("")}</div>
      <button class="btn" style="margin-top:12px" id="mb-gen" onclick="mbBuatKode()">🎟️ Generate kode</button>
      <div id="mb-hasil" style="margin-top:10px">${hasilKode(KODE_BARU)}</div>
    </details>
    <details style="margin:12px 0;padding:12px;border:1px solid var(--border,#334);border-radius:10px">
      <summary style="cursor:pointer;font-weight:700">📜 Kode belum terpakai</summary>
      <button class="btn ghost sm" style="margin:8px 0" onclick="mbMuatKode()">Muat kode (1x baca, maks 60)</button>
      <div id="mb-bebas">${KODE_BEBAS ? hasilKode(KODE_BEBAS, true) : '<span style="color:var(--gray);font-size:13px">Belum dimuat.</span>'}</div>
    </details>
    ${panelPaket(st.siswaList || [], bidang || [])}
    <h3 style="margin:16px 0 8px">Siswa dengan masa membership</h3>
    <div class="seg" style="margin-bottom:10px">${chip("semua", "Semua (" + list.length + ")")}${chip("hampir", "Hampir habis (" + cnt("hampir") + ")")}${chip("habis", "Kedaluwarsa / nonaktif (" + cnt("habis") + ")")}${chip("aktif", "Aktif (" + cnt("aktif") + ")")}${chip("permanen", "Permanen (" + cnt("permanen") + ")")}</div>
    ${rows.length ? `<div style="display:grid;gap:8px">${rows.map(({ s, k }) => `
      <div style="padding:10px 12px;border:1px solid var(--border,#334);border-radius:10px;${k === "habis" ? "opacity:.75" : ""}">
        <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(s.nama || s.email)}</b><span style="font-size:13px">${sisaTeks(s)}</span></div>
        <div style="font-size:12px;color:var(--gray)">${esc(s.email || "")} · ${esc(s.kelas || "-")} · paket ${esc(s.memberPaket ? FBm.memberLabel(s.memberPaket) : "-")}</div>
        ${paketTeks(s) ? `<div style="font-size:12px">${paketTeks(s)}</div>` : ""}
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
          <button class="btn sm" onclick="mbAtur('${s.uid}','1')">+1 bulan</button>
          <button class="btn sm" onclick="mbAtur('${s.uid}','3')">+3 bulan</button>
          <button class="btn sm ghost" onclick="mbAtur('${s.uid}','12')">📆 1 Tahun</button>
          <button class="btn sm ghost" onclick="pkPilih('${s.uid}')">✏️ Ubah paket</button>
          ${s.status === "nonaktif" ? "" : `<button class="btn sm ghost" onclick="toggleStatus('${s.uid}', false)">Nonaktifkan</button>`}
        </div></div>`).join("")}</div>`
      : '<div style="color:var(--gray);font-size:13px">Belum ada siswa dengan masa membership di kelompok ini.</div>'}
  </div>`;
}
function hasilKode(arr, bebas) {
  if (!arr || !arr.length) return "";
  const lbl = (o) => typeof o === "string" ? "" : ` <small style="color:var(--gray)">${esc(FBm.memberLabel(o.paket))}${o.catatan ? " · " + esc(o.catatan) : ""}</small>`;
  const txt = arr.map((o) => typeof o === "string" ? o : o.kode).join("\n");
  return `<div style="display:grid;gap:6px">${arr.map((o) => { const k = typeof o === "string" ? o : o.kode; return `<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><code style="font-size:15px;letter-spacing:1px">${esc(k)}</code>${lbl(o)}<button class="btn sm ghost" onclick="mbSalin('${k}')">Salin</button>${bebas ? `<button class="btn sm ghost" onclick="mbHapusKode('${k}')">Hapus</button>` : ""}</div>`; }).join("")}</div>
  <button class="btn sm ghost" style="margin-top:8px" onclick="mbSalin(${JSON.stringify(txt).replace(/"/g, "&quot;")})">Salin semua</button>`;
}
const _rer = () => CTX && CTX.rerender && CTX.rerender();
window.mbFilter = (k) => { FILTER = k; _rer(); };
window.mbSsw = (m) => { const b = document.getElementById("mb-ssw-box"); if (b) b.style.display = m === "pilih" ? "grid" : "none"; };
window.mbSalin = async (t) => { try { await navigator.clipboard.writeText(t); CTX.toast("Disalin"); } catch (e) { CTX.toast("Gagal menyalin"); } };
window.mbBuatKode = async () => {
  const btn = document.getElementById("mb-gen"); btn.disabled = true;
  try {
    const aksesLevel = {}; document.querySelectorAll(".mb-lv").forEach((c) => aksesLevel[c.dataset.l] = c.checked);
    const mode = document.querySelector('input[name="mb-ssw"]:checked')?.value || "tidak";
    const sb = {}; if (mode === "semua") (window.__mbBidang || []).forEach((b) => sb[b.slug] = true); else if (mode === "pilih") document.querySelectorAll(".mb-sb:checked").forEach((c) => sb[c.dataset.slug] = true);
    const jft = !!document.getElementById("mb-jft").checked;
    if (!Object.values(aksesLevel).some(Boolean) && !jft && !Object.keys(sb).length) throw new Error("Pilih minimal satu akses (JLPT / JFT / SSW).");
    KODE_BARU = await FBm.buatKode({ paket: document.getElementById("mb-paket").value, jumlah: document.getElementById("mb-jml").value, catatan: document.getElementById("mb-cat").value, akses: { aksesLevel, aksesJft: jft, aksesSsw: Object.keys(sb).length > 0, aksesSswBidang: sb } });
    document.getElementById("mb-hasil").innerHTML = hasilKode(KODE_BARU); CTX.toast("Kode dibuat");
  } catch (e) { CTX.toast("Gagal: " + (e.message || e)); } finally { btn.disabled = false; }
};
window.mbMuatKode = async () => { try { KODE_BEBAS = await FBm.daftarKodeBebas(); document.getElementById("mb-bebas").innerHTML = KODE_BEBAS.length ? hasilKode(KODE_BEBAS, true) : "Tidak ada kode yang belum dipakai."; } catch (e) { CTX.toast("Gagal: " + (e.message || e)); } };
window.mbHapusKode = async (k) => { if (!confirm("Hapus kode " + k + "?")) return; try { await FBm.hapusKode(k); KODE_BEBAS = (KODE_BEBAS || []).filter((o) => o.kode !== k); document.getElementById("mb-bebas").innerHTML = hasilKode(KODE_BEBAS, true); } catch (e) { CTX.toast("Gagal: " + (e.message || e)); } };
window.mbAtur = async (uid, paket) => {
  try {
    const r = await FBm.setMembership(uid, paket);
    const sl = window.state.siswaList.find((x) => x.uid === uid);
    if (sl) { Object.assign(sl, r); if (!r.memberSampai) delete sl.memberSampai; sl.status = "aktif"; sl.kelas = FBm.kelasMembership(); }
    CTX.toast("Membership diatur: " + FBm.memberLabel(paket)); _rer();
  } catch (e) { CTX.toast("Gagal: " + (e.message || e)); }
};

/* ---- Atur paket akun siswa yang sudah ada: akses + durasi sekaligus (sama dengan aktivasi bayar DOKU) ---- */
function cariSiswa(arr) {
  const q = PK_CARI.trim().toLowerCase(); if (!q) return [];
  return arr.filter((s) => (s.role || "student") === "student" && (String(s.nama || "").toLowerCase().includes(q) || String(s.email || "").toLowerCase().includes(q))).slice(0, 12);
}
function hasilCari(arr) {
  if (!PK_CARI.trim()) return '<span style="color:var(--gray);font-size:13px">Ketik nama atau email siswa.</span>';
  const r = cariSiswa(arr);
  return r.length ? r.map((s) => `<button type="button" class="btn sm ghost" style="margin:3px" onclick="pkPilih('${s.uid}')">${esc(s.nama || s.email)} <small style="color:var(--gray)">${esc(s.email || "")}</small></button>`).join("")
    : '<span style="color:var(--gray);font-size:13px">Tidak ada siswa yang cocok.</span>';
}
function formPaket(s, bidang) {
  const lv = s.aksesLevel || {}, sb = s.aksesSswBidang || {}, sswOn = s.aksesSsw !== false, as = s.aksesSampai || {}, t0 = Number(s.memberSampai) || 0;
  const belum = FBm.memberSisaMs(s) === null && s.memberPaket !== "permanen";
  // Satu baris per paket: centang, durasinya sendiri, dan tanggal berakhir sekarang.
  const baris = (k, label, on) => {
    const t = k in as ? Number(as[k]) : (on && t0 > Date.now() ? t0 : 0);
    return `<label style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;padding:2px 0"><input type="checkbox" class="pk-cek" data-k="${esc(k)}" ${on ? "checked" : ""}/>
      <span style="min-width:110px">${esc(label)}</span>
      <select class="pk-dur" data-k="${esc(k)}"><option value="1">1 bulan</option><option value="3">3 bulan</option><option value="12">1 tahun</option></select>
      ${t > Date.now() ? `<small style="color:var(--gray)">sekarang s/d ${fmtTgl(t)}</small>` : ""}</label>`;
  };
  return `<div style="margin-top:10px;padding:10px;border:1px solid var(--border,#334);border-radius:10px">
    <div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(s.nama || s.email)}</b><span style="font-size:13px">${belum ? "Belum ada membership" : sisaTeks(s)}</span></div>
    <div style="font-size:12px;color:var(--gray)">${esc(s.email || "")} · ${esc(s.kelas || "-")}${s.status === "nonaktif" ? " · nonaktif" : ""}</div>
    <div class="ba-sec"><b>Akses JLPT</b></div>
    <div>${LV.map((l) => baris(l, "JLPT " + l.toUpperCase(), lv[l] === true)).join("")}</div>
    <div class="ba-sec"><b>Akses JFT</b></div>
    <div>${baris("jft", "JFT-Basic", s.aksesJft === true)}</div>
    <div class="ba-sec"><b>Akses SSW</b> <small style="color:var(--gray)"><a href="#" onclick="pkSemua(true);return false">pilih semua</a> · <a href="#" onclick="pkSemua(false);return false">kosongkan</a></small></div>
    <div style="max-height:260px;overflow:auto;padding:8px;border:1px solid var(--border,#334);border-radius:8px;font-size:13px">
      ${bidang.map((b) => baris("ssw_" + b.slug, (b.nama || b.slug) + (b.jp ? " · " + b.jp : ""), sswOn && sb[b.slug] === true)).join("")}</div>
    <label style="display:flex;gap:6px;align-items:flex-start;margin-top:10px;font-size:13px"><input type="checkbox" id="pk-ulang"/>
      <span>Hitung dari hari ini. Sisa hari lama tidak dihitung. Pakai ini untuk membetulkan tanggal yang salah.</span></label>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:10px">
      <button class="btn" id="pk-simpan" onclick="pkSimpan()">💾 Simpan &amp; aktifkan</button>
      <button class="btn ghost sm" onclick="pkBatal()">Batal</button>
    </div>
    <p style="color:var(--gray);font-size:12px;margin:6px 0 0">Tiap paket dihitung sendiri. Yang dicentang aktif dengan durasinya masing-masing, yang tidak dicentang ditutup. Tanpa "hitung dari hari ini", durasi ditambahkan ke sisa hari paket itu, sama seperti siswa yang bayar sendiri.</p>
  </div>`;
}
function panelPaket(arr, bidang) {
  const s = PK_UID && arr.find((x) => x.uid === PK_UID);
  return `<details ${PK_UID || PK_CARI ? "open" : ""} id="pk-box" style="margin:12px 0;padding:12px;border:1px solid var(--pink);border-radius:10px">
      <summary style="cursor:pointer;font-weight:700;color:var(--pink)">🧑‍🎓 Atur paket akun siswa yang sudah ada</summary>
      <p style="color:var(--gray);font-size:13px;margin:8px 0">Cari siswanya, pilih aksesnya (JLPT, JFT, SSW), lalu pilih 1 bulan, 3 bulan, atau 1 tahun.</p>
      <input type="search" id="pk-cari" placeholder="Cari nama atau email siswa" value="${esc(PK_CARI)}" oninput="pkCari(this.value)" style="width:100%"/>
      <div id="pk-hasil" style="margin-top:6px">${s ? "" : hasilCari(arr)}</div>
      <div id="pk-form">${s ? formPaket(s, bidang) : ""}</div>
    </details>`;
}
window.pkCari = (q) => { PK_CARI = q; PK_UID = null; const f = document.getElementById("pk-form"); if (f) f.innerHTML = ""; const h = document.getElementById("pk-hasil"); if (h) h.innerHTML = hasilCari(window.state.siswaList || []); };
window.pkPilih = (uid) => { PK_UID = uid; _rer(); setTimeout(() => document.getElementById("pk-box")?.scrollIntoView({ behavior: "smooth", block: "start" }), 50); };
window.pkBatal = () => { PK_UID = null; _rer(); };
window.pkSemua = (on) => document.querySelectorAll(".pk-cek").forEach((c) => { if (c.dataset.k.startsWith("ssw_")) c.checked = on; });
window.pkSimpan = async () => {
  const btn = document.getElementById("pk-simpan"); if (btn) btn.disabled = true;
  try {
    const s = (window.state.siswaList || []).find((x) => x.uid === PK_UID); if (!s) throw new Error("Siswa tidak ditemukan");
    const dur = {}; document.querySelectorAll(".pk-dur").forEach((d) => { dur[d.dataset.k] = d.value; });
    const paketPer = {}; document.querySelectorAll(".pk-cek:checked").forEach((c) => { paketPer[c.dataset.k] = dur[c.dataset.k] || "1"; });
    const ulang = !!document.getElementById("pk-ulang")?.checked;
    const n = Object.keys(paketPer).length;
    if (!confirm(`Atur ${n} paket untuk ${s.nama || s.email}${ulang ? ", dihitung dari hari ini" : ""}? Paket yang tidak dicentang ditutup.`)) { if (btn) btn.disabled = false; return; }
    const r = await FBm.aturPaketSiswa(PK_UID, { paketPer, sswSemua: (window.__mbBidang || []).map((b) => b.slug), ulang });
    Object.assign(s, r); delete s.demoSejak;
    CTX.toast("✓ " + n + " paket diatur");
    PK_UID = null; PK_CARI = ""; _rer();
  } catch (e) { CTX.toast("Gagal: " + (e.message || e)); if (btn) btn.disabled = false; }
};
