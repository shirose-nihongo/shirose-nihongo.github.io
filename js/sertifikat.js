/* Sertifikat simulasi — digambar di canvas, diunduh sebagai PNG. Desain sendiri. */
export function gambar(d) {
  const W = 1600, H = 1130, c = document.createElement("canvas");
  c.width = W; c.height = H;
  const x = c.getContext("2d");
  x.fillStyle = "#fffdf6"; x.fillRect(0, 0, W, H);
  x.strokeStyle = "#1f3a5f"; x.lineWidth = 14; x.strokeRect(40, 40, W - 80, H - 80);
  x.strokeStyle = "#c9a227"; x.lineWidth = 3; x.strokeRect(68, 68, W - 136, H - 136);
  x.textAlign = "center";
  const t = (s, y, px, bold, col) => {
    x.font = `${bold ? "bold " : ""}${px}px "Noto Sans JP", "Hiragino Sans", sans-serif`;
    x.fillStyle = col || "#1f3a5f"; x.fillText(s, W / 2, y);
  };
  t("Shirose Nihongo", 170, 38, false, "#8a6d00");
  t("SERTIFIKAT SIMULASI", 270, 84, true);
  t("Latihan mandiri — BUKAN sertifikat resmi", 322, 30, false, "#b00020");
  t("Diberikan kepada", 430, 34, false, "#555");
  t(d.nama || "Peserta", 530, 78, true, "#111");
  x.fillStyle = "#c9a227"; x.fillRect(W / 2 - 340, 556, 680, 4);
  t("telah menyelesaikan", 630, 34, false, "#555");
  t(d.judul, 700, 50, true);
  t(d.hasil, 800, 64, true, d.warna || "#1f3a5f");
  if (d.sub) t(d.sub, 860, 32, false, "#333");
  t(d.tanggal, 960, 30, false, "#333");
  t("Skor adalah estimasi latihan internal, tidak setara hasil JFT-Basic / JLPT resmi.", 1030, 24, false, "#777");
  return c;
}
export function unduh(d) {
  const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
  const a = document.createElement("a");
  a.download = "sertifikat-simulasi-shirose.png";
  a.href = gambar({ tanggal: tgl, ...d }).toDataURL("image/png");
  a.click();
}
