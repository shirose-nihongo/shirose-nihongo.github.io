/* Tab "Kontak WA" di teacher.html: nomor WhatsApp yang diisi siswa saat bikin akun (kontak_wa/{uid}).
 * Firestore hanya mengizinkan akun pemilik membaca koleksi ini. */
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const tgl = (t) => { const ms = t && t.toMillis ? t.toMillis() : 0; return ms ? new Date(ms).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" }) : "–"; };
let _data = [];

export async function renderKontakWa(FB) {
  try { _data = await FB.listKontakWa(); }
  catch (e) {
    return `<h2>📱 Kontak WA</h2><p style="color:var(--gray)">Tidak bisa membuka daftar ini. Hanya akun pemilik yang boleh membaca, dan aturan Firestore untuk <b>kontak_wa</b> harus sudah dipasang.</p><pre style="font-size:11px;opacity:.7">${esc(e.code || e.message || e)}</pre>`;
  }
  const rows = _data.map(d => `<tr><td>${esc(d.nama) || "–"}</td><td><a href="https://wa.me/${esc(d.wa)}" target="_blank" rel="noopener">+${esc(d.wa)}</a></td><td>${esc(d.email)}</td><td>${tgl(d.waktu)}</td></tr>`).join("");
  return `<h2>📱 Kontak WA</h2>
    <p style="color:var(--gray);font-size:13px">Nomor WhatsApp yang diisi saat bikin akun baru. Total <b>${_data.length}</b>.</p>
    <div style="display:flex;gap:8px;margin:10px 0"><button class="btn" onclick="waSalin()">Salin semua nomor</button><button class="btn ghost" onclick="waCsv()">Unduh CSV</button></div>
    <div class="table-wrap"><table><thead><tr><th>Nama</th><th>WhatsApp</th><th>Akun</th><th>Diisi</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="4" style="color:var(--gray);text-align:center">Belum ada.</td></tr>'}</tbody></table></div>`;
}

window.waSalin = async () => {
  try { await navigator.clipboard.writeText(_data.map(d => "+" + d.wa).join("\n")); window.toast && window.toast(`${_data.length} nomor disalin`); }
  catch (e) { window.toast && window.toast("Gagal menyalin"); }
};
window.waCsv = () => {
  const q = (s) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const csv = ["nama,whatsapp,akun,diisi", ..._data.map(d => [q(d.nama), q("+" + d.wa), q(d.email), q(tgl(d.waktu))].join(","))].join("\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" }));
  a.download = "kontak-wa-shirose.csv"; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
};
