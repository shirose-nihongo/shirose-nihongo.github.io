// node tools/test-admin-kode.mjs — uji POST /kode di cloudflare/admin-worker.js (tukar kode unik berdurasi per paket), Firestore tiruan.
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const src = readFileSync(new URL("../cloudflare/admin-worker.js", import.meta.url), "utf8").replace("export default {", "const __w = {") + "\nexport { tukarKode, fields, encMap };\n";
const f = join(mkdtempSync(join(tmpdir(), "adm-")), "w.mjs"); writeFileSync(f, src);
const { tukarKode, fields, encMap } = await import(f);

const DAY = 86400000, sa = { project_id: "p" };
let db, commits;
globalThis.fetch = async (url, o = {}) => {
  const path = decodeURIComponent(String(url)).split("/documents/")[1];
  if (String(url).endsWith(":commit")) {
    const b = JSON.parse(o.body); commits.push(b);
    for (const w of b.writes) { const p = w.update.name.split("/documents/")[1]; const cur = db[p] || {}; const nf = fields({ fields: w.update.fields });
      for (const k of w.updateMask.fieldPaths) { if (k in nf) cur[k] = nf[k]; else delete cur[k]; } db[p] = cur; }
    return new Response("{}", { status: 200 });
  }
  if (!(path in db)) return new Response("{}", { status: 404 });
  return new Response(JSON.stringify({ fields: encMap(db[path]), updateTime: "t" }), { status: 200 });
};
const jalan = async (uid, kode) => { let hasil; await tukarKode(sa, "tok", { uid }, kode, (c, j) => (hasil = { c, j })); return hasil; };
const now = Date.now();

// Siswa lama bertanggal satu (N5 s/d +10 hari) menukar kode N1 1 tahun, JFT 1 tahun, SSW Truk & Bus 1 bulan.
db = { "kode/ABCD-EFGH-JKLM": { paket: "12", terpakai: false, paketPer: { n1: "12", jft: "12", "ssw_auto-transport": "1" } },
  "siswa/u1": { role: "student", memberSampai: now + 10 * DAY, aksesLevel: { n5: true }, aksesJft: false, demoSejak: 5 } };
commits = [];
let r = await jalan("u1", "abcd-efgh-jklm");
assert.equal(r.c, 200, JSON.stringify(r.j));
const s1 = db["siswa/u1"], near = (a, b) => Math.abs(a - b) < 5000;
assert.ok(near(s1.aksesSampai.n1, now + 365 * DAY) && near(s1.aksesSampai.jft, now + 365 * DAY) && near(s1.aksesSampai["ssw_auto-transport"], now + 30 * DAY));
assert.ok(near(s1.aksesSampai.n5, now + 10 * DAY), "paket lama tetap");
assert.equal(s1.aksesLevel.n5, true); assert.equal(s1.aksesLevel.n1, true); assert.equal(s1.aksesSswBidang["auto-transport"], true);
assert.equal(s1.memberPaket, "12"); assert.equal(s1.kodeTerakhir, "ABCD-EFGH-JKLM"); assert.ok(!("demoSejak" in s1));
assert.equal(db["kode/ABCD-EFGH-JKLM"].terpakai, true); assert.equal(db["kode/ABCD-EFGH-JKLM"].olehUid, "u1");
// Dipakai lagi: ditolak.
r = await jalan("u1", "ABCD-EFGH-JKLM"); assert.equal(r.c, 409);

// Daftar baru pakai kode: situs sudah membuat profil bertanggal satu, server memecah per paket dari waktu kode dipakai.
const t = now - 60000;
db = { "kode/NEWW-CODE-XXXX": { paket: "12", terpakai: true, olehUid: "u2", terpakaiPada: t, paketPer: { n1: "12", "ssw_kaigo": "1" } },
  "siswa/u2": { role: "student", kodeDaftar: "NEWW-CODE-XXXX", memberSampai: t + 365 * DAY, aksesLevel: { n1: true }, aksesSswBidang: { kaigo: true }, aksesSsw: true } };
commits = [];
r = await jalan("u2", "NEWW-CODE-XXXX");
assert.equal(r.c, 200, JSON.stringify(r.j));
assert.deepEqual(db["siswa/u2"].aksesSampai, { n1: t + 365 * DAY, ssw_kaigo: t + 30 * DAY });
assert.equal(db["kode/NEWW-CODE-XXXX"].paketDiterapkan, true);
r = await jalan("u2", "NEWW-CODE-XXXX"); assert.equal(r.c, 409, "tidak diterapkan dua kali");
// Kode orang lain: ditolak.
db["kode/NEWW-CODE-XXXX"].paketDiterapkan = false;
r = await jalan("u3", "NEWW-CODE-XXXX"); assert.equal(r.c, 404);
console.log("OK test-admin-kode");
