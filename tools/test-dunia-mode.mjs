// Pemilih mode Dunia tanpa browser: hanya 3 mode (Peta, 3D Belakang, 3D Atas), berpindah dengan benar. node tools/test-dunia-mode.mjs
import { pasangMode } from "../js/dunia-mode.js";
let gagal = 0; const ok = (y, n) => { console.log((y ? "ok - " : "GAGAL: ") + n); if (!y) gagal++; };
const SUDUT = ["belakang", "atas"], html = [];
const tiga = (s) => ({ s, sudut() { return this.s; }, gantiSudut() { this.s = SUDUT[(SUDUT.indexOf(this.s) + 1) % SUDUT.length]; } });
const w = { scene: "sendagi", tiga: null }, DN = { tutupDlg() {}, segar3D() {}, async mode3D() { w.tiga = w.tiga ? null : tiga("belakang"); } };
pasangMode(DN, { root: () => ({ insertAdjacentHTML: (_, h) => html.push(h) }), W: () => w, ada3D: (id) => id === "sendagi" });
DN.pilihMode(); const isi = html.at(-1);
ok((isi.match(/DN\.pakaiMode/g) || []).length === 3 && !/mata|sepeda|immerse/i.test(isi.replace(/mode-\w+\.webp/g, "")), "menu cuma 3 mode");
ok(isi.includes("pakaiMode('peta')\"") && /class="kini"[^>]*pakaiMode\('peta'\)/.test(isi), "di peta 2D, Peta yang ditandai");
await DN.pakaiMode("atas"); ok(w.tiga?.sudut() === "atas", "pilih 3D Atas dari Peta");
await DN.pakaiMode("belakang"); ok(w.tiga?.sudut() === "belakang", "pilih 3D Belakang dari 3D Atas");
await DN.pakaiMode("peta"); ok(!w.tiga, "kembali ke Peta");
w.scene = "kamar"; DN.pilihMode(); ok((html.at(-1).match(/DN\.pakaiMode/g) || []).length === 1, "tempat tanpa 3D: hanya Peta");
process.exit(gagal ? 1 : 0);
