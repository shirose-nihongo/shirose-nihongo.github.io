// node tools/test-doku-worker.mjs — uji cloudflare/doku-worker.js dengan DOKU & Firebase tiruan.
import assert from "node:assert/strict";
import { createHash, createHmac, generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";

const asli = readFileSync(new URL("../cloudflare/doku-worker.js", import.meta.url), "utf8");
const P = JSON.parse(/\/\*PRODUK\*\/([\s\S]*?)\/\*\/PRODUK\*\//.exec(asli)[1]);
assert.deepEqual(P["jlpt-n5-n4-3"], { nama: "JLPT N5 + N4 3 bulan", paket: "3", harga: 75000, aksesLevel: { n5: true, n4: true } });
assert.deepEqual(P["construction-sipil-mensetsu-1"].aksesSswBidang, { construction: true, "construction-bangunan": false, "construction-lifeline": false }, "subbidang yang dijual terpisah tidak ikut terbuka");
assert.deepEqual(P["kaigo-mensetsu-1"].aksesSswBidang, { kaigo: true, "kaigo-jp": true });
const src = asli.replace(/\/\*PRODUK\*\/[\s\S]*?\/\*\/PRODUK\*\//, JSON.stringify({ "n5-1": { nama: "N5 1 bulan", paket: "1", harga: 20000, aksesLevel: { n5: true } } }));
const worker = (await import("data:text/javascript," + encodeURIComponent(src))).default;
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const env = {
  WEBHOOK_KUNCI: "rahasia", DOKU_API: "https://doku.test", DOKU_CLIENT_ID: "BRN-1", DOKU_SECRET_KEY: "SK-1",
  FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ project_id: "p", client_email: "a@p", private_key: privateKey }),
};
const ID = "shr-mjabc123-0a1b2c3d";

// Tanda tangan dihitung ulang persis seperti dokumentasi DOKU (non-SNAP).
function cekTanda(h, target, body) {
  assert.equal(h["Client-Id"], "BRN-1");
  assert.match(h["Request-Timestamp"], /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/);
  const baris = ["Client-Id:BRN-1", "Request-Id:" + h["Request-Id"], "Request-Timestamp:" + h["Request-Timestamp"], "Request-Target:" + target];
  if (body != null) baris.push("Digest:" + createHash("sha256").update(body).digest("base64"));
  assert.equal(h.Signature, "HMACSHA256=" + createHmac("sha256", "SK-1").update(baris.join("\n")).digest("base64"));
}

let dunia, commits, bayarBody;
const res = (o, status = 200) => new Response(JSON.stringify(o), { status });
const sv = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? { integerValue: String(v) } : { stringValue: v }]));
globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  if (url === "https://doku.test/checkout/v1/payment") {
    cekTanda(init.headers, "/checkout/v1/payment", init.body);
    bayarBody = JSON.parse(init.body);
    return res({ message: ["SUCCESS"], response: { payment: { url: "https://sandbox.doku.com/checkout-link-v2/abc" } } });
  }
  if (url.startsWith("https://doku.test/orders/v1/status/")) {
    cekTanda(init.headers, new URL(url).pathname, null);
    return dunia.trx ? res(dunia.trx) : res({}, 404);
  }
  if (url.includes("oauth2")) return res({ access_token: "t" });
  if (url.includes("accounts:lookup?key=")) return JSON.parse(init.body).idToken === "baik" ? res({ users: [{ localId: "u1", email: "A@x.com" }] }) : res({}, 400);
  if (url.includes("accounts:lookup")) return res({ users: dunia.akun ? [dunia.akun] : [] });
  if (url.endsWith(":commit")) { commits.push(JSON.parse(init.body).writes); return res({}); }
  if (url.includes("/bayar_trx/")) return dunia.catatan ? res({ updateTime: "t0", fields: sv(dunia.catatan) }) : res({}, 404);
  return res({ updateTime: "t1", fields: dunia.siswa });
};
const kirim = (path, body, headers = {}) => worker.fetch(new Request("https://w.test" + path, { method: "POST", headers, body: JSON.stringify(body) }), env)
  .then(async (r) => ({ status: r.status, body: await r.json() }));
async function notif(ubah = {}, kunci = "rahasia") {
  dunia = {
    trx: { order: { invoice_number: ID, amount: 20000 }, transaction: { status: "SUCCESS" } },
    catatan: { uid: "u1", produk: "n5-1", harga: 20000, status: "menunggu" },
    akun: { localId: "u1" }, siswa: { role: { stringValue: "student" } }, ...ubah,
  };
  commits = [];
  return kirim("/notif?k=" + kunci, { order: { invoice_number: ID, amount: 20000 }, transaction: { status: "SUCCESS" } });
}

// /bayar: akun diikat dari ID token, harga dari PRODUK (bukan dari pembeli)
dunia = {}; commits = [];
let r = await kirim("/bayar", { produk: "n5-1", harga: 1 }, { Authorization: "Bearer baik" });
assert.equal(r.body.redirect_url, "https://sandbox.doku.com/checkout-link-v2/abc");
const order = commits[0][0].update;
const oid = order.name.split("/").pop();
assert.match(oid, /^shr-[a-z0-9]{6,12}-[a-f0-9]{8}$/);
assert.equal(order.fields.uid.stringValue, "u1");
assert.equal(order.fields.harga.integerValue, "20000");
assert.equal(bayarBody.order.amount, 20000);
assert.equal(bayarBody.order.invoice_number, oid);
assert.match(bayarBody.order.line_items[0].name, /^[\x20-\x7e]+$/);
assert.equal(bayarBody.order.callback_url, "https://shirosenihongo.com/?bayar=" + oid);
assert.equal(bayarBody.customer.email, "a@x.com");
assert.equal(bayarBody.additional_info.override_notification_url, "https://w.test/notif?k=rahasia");
assert.equal((await kirim("/bayar", { produk: "n5-1" }, { Authorization: "Bearer jahat" })).status, 401);
assert.equal((await kirim("/bayar", { produk: "__proto__" }, { Authorization: "Bearer baik" })).status, 400);
// akun permanen / staf ditolak sebelum DOKU dipanggil, jadi tidak ada uang yang masuk
for (const siswa of [{ memberPaket: { stringValue: "permanen" } }, { role: { stringValue: "guru" } }]) {
  dunia = { siswa }; commits = []; bayarBody = null;
  r = await kirim("/bayar", { produk: "n5-1" }, { Authorization: "Bearer baik" });
  assert.equal(r.status, 400);
  assert.equal(commits.length, 0);
  assert.equal(bayarBody, null);
}

// /notif lunas -> membership aktif 30 hari
r = await notif();
assert.equal(r.body.ok, true);
const [siswa, catatan] = commits[0];
const hari = (Number(siswa.update.fields.memberSampai.integerValue) - Date.now()) / 86400000;
assert.ok(hari > 29.9 && hari <= 30);
assert.equal(siswa.update.fields.aksesLevel.mapValue.fields.n5.booleanValue, true);
assert.equal(catatan.update.fields.status.stringValue, "aktif");
assert.equal(catatan.currentDocument.updateTime, "t0");

const nanti = Date.now() + 10 * 86400000;
const lvb = (o) => ({ mapValue: { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { booleanValue: v }])) } });
// paket yang sama dibeli lagi: masa aktif N5 ditambah ke sisa harinya
await notif({ siswa: { memberSampai: { integerValue: String(nanti) }, aksesLevel: lvb({ n5: true }) } });
assert.equal(Number(commits[0][0].update.fields.memberSampai.integerValue), nanti + 30 * 86400000);
assert.equal(Number(commits[0][0].update.fields.aksesSampai.mapValue.fields.n5.integerValue), nanti + 30 * 86400000);
// paket lain: N1 yang sudah ada tidak ikut bertambah, N5 baru 30 hari
const setahun = Date.now() + 365 * 86400000;
await notif({ siswa: { memberSampai: { integerValue: String(setahun) }, aksesLevel: lvb({ n1: true }) } });
let sf = commits[0][0].update.fields;
assert.equal(Number(sf.aksesSampai.mapValue.fields.n1.integerValue), setahun);
assert.ok(Math.abs(Number(sf.aksesSampai.mapValue.fields.n5.integerValue) - (Date.now() + 30 * 86400000)) < 5000);
assert.equal(Number(sf.memberSampai.integerValue), setahun);
assert.equal(Number(sf.aksesHabis.integerValue), Number(sf.aksesSampai.mapValue.fields.n5.integerValue));

// masih aktif: akses lama digabung dengan paket baru (N4 + JFT tetap ada, N5 ditambah)
const lv = (o) => ({ mapValue: { fields: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, { booleanValue: v }])) } });
await notif({ siswa: { memberSampai: { integerValue: String(nanti) }, aksesLevel: lv({ n4: true }), aksesJft: { booleanValue: true } } });
let f = commits[0][0].update.fields;
assert.equal(f.aksesLevel.mapValue.fields.n4.booleanValue, true);
assert.equal(f.aksesLevel.mapValue.fields.n5.booleanValue, true);
assert.equal(f.aksesJft.booleanValue, true);
// sudah habis: akses lama tidak ikut, hanya paket baru
await notif({ siswa: { memberSampai: { integerValue: String(Date.now() - 86400000) }, aksesLevel: lv({ n4: true }), aksesJft: { booleanValue: true } } });
f = commits[0][0].update.fields;
assert.equal(f.aksesLevel.mapValue.fields.n4, undefined);
assert.equal(f.aksesJft.booleanValue, false);

assert.equal((await notif({}, "salah")).status, 401);
// situs memanggil /cek saat siswa kembali dari DOKU: tanpa kunci, tapi tetap dicek ulang ke DOKU
await notif(); commits = [];
r = await kirim("/cek", { order: ID });
assert.equal(r.body.ok, true);
assert.equal(commits.length, 1);
dunia.trx = { order: { invoice_number: ID, amount: 20000 }, transaction: { status: "PENDING" } }; commits = [];
assert.equal((await kirim("/cek", { order: ID })).body.abaikan, "belum lunas");
assert.equal(commits.length, 0);
// notifikasi QRIS berbentuk form juga diproses lewat cek status
await notif(); commits = [];
r = await worker.fetch(new Request("https://w.test/notif?k=rahasia", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "INVOICE=" + ID + "&TXNSTATUS=S" }), env).then((x) => x.json());
assert.equal(r.ok, true);
await notif({ catatan: { uid: "u1", produk: "n5-1", harga: 20000, status: "aktif" } });
assert.equal(commits.length, 0, "order yang sama tidak boleh diproses dua kali");
await notif({ catatan: null });
assert.equal(commits.length, 0, "order yang tidak dibuat lewat /bayar diabaikan");
for (const trx of [null, { order: { invoice_number: ID, amount: 20000 }, transaction: { status: "PENDING" } },
  { order: { invoice_number: "lain", amount: 20000 }, transaction: { status: "SUCCESS" } }]) {
  await notif({ trx });
  assert.equal(commits.length, 0, "notifikasi yang mengaku lunas tidak dipercaya: " + JSON.stringify(trx));
}
for (const [alasan, ubah] of [
  ["nominal kurang", { trx: { order: { invoice_number: ID, amount: "1000.00" }, transaction: { status: "SUCCESS" } } }],
  ["akun tidak ditemukan", { akun: null }],
  ["akun staf", { siswa: { role: { stringValue: "guru" } } }],
]) {
  assert.equal((await notif(ubah)).body.alasan, alasan);
  assert.equal(commits[0].length, 1, "hanya catatan, profil tidak diubah");
}
// cron tiap jam: paket yang lewat ditutup, yang lain tetap
{
  const lalu = Date.now() - 86400000, depan = Date.now() + 86400000 * 50;
  const doc = { name: "projects/p/databases/(default)/documents/siswa/u9", updateTime: "t9", fields: {
    memberSampai: { integerValue: String(depan) }, aksesHabis: { integerValue: String(lalu) }, aksesLevel: lvb({ n4: true, n1: true }),
    aksesSampai: { mapValue: { fields: { n4: { integerValue: String(lalu) }, n1: { integerValue: String(depan) } } } } } };
  const asal = globalThis.fetch; let tanya = null; commits = [];
  globalThis.fetch = async (url, init) => { if (String(url).endsWith(":runQuery")) { tanya = JSON.parse(init.body); return res([{ document: doc }, { readTime: "x" }]); } return asal(url, init); };
  const tunggu = []; await worker.scheduled({}, env, { waitUntil: (p) => tunggu.push(p) }); await Promise.all(tunggu);
  globalThis.fetch = asal;
  assert.equal(tanya.structuredQuery.where.fieldFilter.field.fieldPath, "aksesHabis");
  const w = commits[0][0];
  assert.equal(w.update.name.endsWith("/siswa/u9"), true);
  assert.equal(w.currentDocument.updateTime, "t9");
  assert.equal(w.update.fields.aksesLevel.mapValue.fields.n4.booleanValue, false);
  assert.equal(w.update.fields.aksesLevel.mapValue.fields.n1.booleanValue, true);
  assert.equal(Number(w.update.fields.aksesHabis.integerValue), depan);
  assert.equal(w.updateMask.fieldPaths.includes("memberSampai"), false);
}
console.log("OK doku-worker");
