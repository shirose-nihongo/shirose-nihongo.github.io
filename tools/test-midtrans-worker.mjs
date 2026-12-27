// node tools/test-midtrans-worker.mjs — uji cloudflare/midtrans-worker.js dengan Midtrans & Firebase tiruan.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";

const asli = readFileSync(new URL("../cloudflare/midtrans-worker.js", import.meta.url), "utf8");
const P = JSON.parse(/\/\*PRODUK\*\/([\s\S]*?)\/\*\/PRODUK\*\//.exec(asli)[1]);
assert.deepEqual(P["jlpt-n5-n4-3"], { nama: "JLPT N5 + N4 3 bulan", paket: "3", harga: 75000, aksesLevel: { n5: true, n4: true } });
assert.deepEqual(P["construction-sipil-mensetsu-1"].aksesSswBidang, { construction: true, "construction-bangunan": false, "construction-lifeline": false }, "subbidang yang dijual terpisah tidak ikut terbuka");
assert.deepEqual(P["kaigo-mensetsu-1"].aksesSswBidang, { kaigo: true, "kaigo-jp": true });
const src = asli.replace(/\/\*PRODUK\*\/[\s\S]*?\/\*\/PRODUK\*\//, JSON.stringify({ "n5-1": { nama: "N5 1 bulan", paket: "1", harga: 20000, aksesLevel: { n5: true } } }));
const worker = (await import("data:text/javascript," + encodeURIComponent(src))).default;
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const env = {
  WEBHOOK_KUNCI: "rahasia", MIDTRANS_API: "https://api.mt.test", MIDTRANS_SNAP: "https://app.mt.test", MIDTRANS_SERVER_KEY: "sk",
  FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ project_id: "p", client_email: "a@p", private_key: privateKey }),
};
const ID = "shr-mjabc123-0a1b2c3d";

let dunia, commits, snapBody;
const res = (o, status = 200) => new Response(JSON.stringify(o), { status });
const sv = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? { integerValue: String(v) } : { stringValue: v }]));
globalThis.fetch = async (url, init) => {
  url = String(url);
  if (url.startsWith("https://api.mt.test")) { assert.equal(init.headers.Authorization, "Basic " + btoa("sk:")); return res(dunia.trx); }
  if (url.startsWith("https://app.mt.test")) { snapBody = JSON.parse(init.body); return res({ token: "t", redirect_url: "https://app.mt.test/r/t" }, 201); }
  if (url.includes("oauth2")) return res({ access_token: "t" });
  if (url.includes("accounts:lookup?key=")) return JSON.parse(init.body).idToken === "baik" ? res({ users: [{ localId: "u1", email: "A@x.com" }] }) : res({}, 400);
  if (url.includes("accounts:lookup")) return res({ users: dunia.akun ? [dunia.akun] : [] });
  if (url.endsWith(":commit")) { commits.push(JSON.parse(init.body).writes); return res({}); }
  if (url.includes("/midtrans_trx/")) return dunia.catatan ? res({ updateTime: "t0", fields: sv(dunia.catatan) }) : res({}, 404);
  return res({ updateTime: "t1", fields: dunia.siswa });
};
const kirim = (path, body, headers = {}) => worker.fetch(new Request("https://w.test" + path, { method: "POST", headers, body: JSON.stringify(body) }), env)
  .then(async (r) => ({ status: r.status, body: await r.json() }));
async function notif(ubah = {}, kunci = "rahasia") {
  dunia = {
    trx: { order_id: ID, status_code: "200", transaction_status: "settlement", fraud_status: "accept", gross_amount: "20000.00" },
    catatan: { uid: "u1", produk: "n5-1", harga: 20000, status: "menunggu" },
    akun: { localId: "u1" }, siswa: { role: { stringValue: "student" } }, ...ubah,
  };
  commits = [];
  return kirim("/notif?k=" + kunci, { order_id: ID, transaction_status: "settlement" });
}

// /bayar: akun diikat dari ID token, harga dari PRODUK (bukan dari pembeli)
dunia = {}; commits = [];
let r = await kirim("/bayar", { produk: "n5-1", harga: 1 }, { Authorization: "Bearer baik" });
assert.equal(r.body.redirect_url, "https://app.mt.test/r/t");
const order = commits[0][0].update;
assert.match(order.name.split("/").pop(), /^shr-[a-z0-9]{6,12}-[a-f0-9]{8}$/);
assert.equal(order.fields.uid.stringValue, "u1");
assert.equal(order.fields.harga.integerValue, "20000");
assert.equal(snapBody.transaction_details.gross_amount, 20000);
assert.equal(snapBody.customer_details.email, "a@x.com");
assert.equal((await kirim("/bayar", { produk: "n5-1" }, { Authorization: "Bearer jahat" })).status, 401);
assert.equal((await kirim("/bayar", { produk: "__proto__" }, { Authorization: "Bearer baik" })).status, 400);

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
await notif({ siswa: { memberSampai: { integerValue: String(nanti) } } });
assert.equal(Number(commits[0][0].update.fields.memberSampai.integerValue), nanti + 30 * 86400000);

assert.equal((await notif({}, "salah")).status, 401);
await notif({ catatan: { uid: "u1", produk: "n5-1", harga: 20000, status: "aktif" } });
assert.equal(commits.length, 0, "order yang sama tidak boleh diproses dua kali");
await notif({ catatan: null });
assert.equal(commits.length, 0, "order yang tidak dibuat lewat /bayar diabaikan");
for (const trx of [{ transaction_status: "pending" }, { transaction_status: "capture", fraud_status: "deny" }]) {
  await notif({ trx: { order_id: ID, status_code: "200", gross_amount: "20000.00", ...trx } });
  assert.equal(commits.length, 0);
}
for (const [alasan, ubah] of [
  ["nominal kurang", { trx: { order_id: ID, status_code: "200", transaction_status: "settlement", gross_amount: "1000.00" } }],
  ["akun tidak ditemukan", { akun: null }],
  ["akun staf", { siswa: { role: { stringValue: "guru" } } }],
]) {
  assert.equal((await notif(ubah)).body.alasan, alasan);
  assert.equal(commits[0].length, 1, "hanya catatan, profil tidak diubah");
}
console.log("OK midtrans-worker");
