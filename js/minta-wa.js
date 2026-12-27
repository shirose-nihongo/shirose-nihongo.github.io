/* Tanya nomor WhatsApp sekali, saat akun baru dibuat (email, nomor WA, atau Google).
 * Akun lama tidak ditanya. Akun yang daftar pakai nomor WA langsung tersimpan tanpa ditanya.
 * Disimpan ke kontak_wa/{uid}; daftarnya hanya bisa dibaca pemilik di teacher.html (tab Kontak WA). */
const BARU_MS = 30 * 60 * 1000;   // akun dianggap baru selama 30 menit sejak dibuat

export function normWa(v) {
  let d = String(v || "").replace(/\D/g, "");
  if (d.startsWith("0")) d = "62" + d.slice(1);
  else if (d.startsWith("8")) d = "62" + d;
  return /^62\d{8,13}$/.test(d) ? d : "";
}

export function mintaWa(FB, user) {
  if (!user || user.isAnonymous) return;
  const key = "shirose-wa-" + user.uid;
  try { if (localStorage.getItem(key)) return; } catch (e) { return; }
  const tandai = () => { try { localStorage.setItem(key, "1"); } catch (e) {} };
  const dibuat = Date.parse(user.metadata && user.metadata.creationTime || "") || 0;
  if (Date.now() - dibuat > BARU_MS) { tandai(); return; }   // akun lama: tidak ditanya

  const dariLogin = /^(\d{9,15})@shirose\.com$/.exec(String(user.email || ""));
  if (dariLogin && normWa(dariLogin[1])) {   // daftar pakai nomor WA: simpan tanpa bertanya
    FB.simpanWa(normWa(dariLogin[1])).then(tandai).catch(e => console.warn("simpanWa", e));
    return;
  }
  if (document.getElementById("wa-ov")) return;
  const ov = document.createElement("div");
  ov.id = "wa-ov";
  ov.style.cssText = "position:fixed;inset:0;z-index:9600;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(5,10,25,.72)";
  ov.innerHTML = `<div class="auth-card" role="dialog" aria-modal="true" aria-labelledby="wa-jdl" style="max-width:380px;width:100%">
    <h2 id="wa-jdl">Nomor WhatsApp kamu</h2>
    <p class="sub">Supaya admin Shirose bisa kirim info kelas dan bantu kalau akunmu bermasalah. Nomor ini tidak ditampilkan ke siswa lain.</p>
    <div class="form-group"><label for="wa-no">Nomor WhatsApp</label>
      <input type="tel" id="wa-no" inputmode="tel" placeholder="081234567890" autocomplete="tel" maxlength="20"/></div>
    <button class="btn" id="wa-ok" style="width:100%">Simpan</button>
    <div id="wa-err" class="auth-err" style="margin-top:8px"></div>
    <button class="btn ghost" id="wa-x" style="width:100%;margin-top:8px;font-size:12px">Nanti saja</button>
  </div>`;
  document.body.append(ov);
  const inp = ov.querySelector("#wa-no"), err = ov.querySelector("#wa-err"), ok = ov.querySelector("#wa-ok");
  const tutup = () => { tandai(); ov.remove(); };
  const simpan = async () => {
    const wa = normWa(inp.value);
    if (!wa) { err.textContent = "Tulis nomor WhatsApp yang benar, contoh 081234567890."; inp.focus(); return; }
    ok.disabled = true; err.textContent = "";
    try { await FB.simpanWa(wa); tutup(); window.toast && window.toast("Nomor WhatsApp tersimpan. Terima kasih!"); }
    catch (e) { ok.disabled = false; err.textContent = "Gagal menyimpan, coba lagi sebentar."; console.warn("simpanWa", e); }
  };
  ok.onclick = simpan;
  inp.onkeydown = (e) => { if (e.key === "Enter") simpan(); };
  ov.querySelector("#wa-x").onclick = tutup;
  setTimeout(() => inp.focus(), 50);
}
