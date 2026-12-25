// node tools/test-mayar-worker.mjs — uji cloudflare/mayar-worker.js dengan Mayar & Firebase tiruan.
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../cloudflare/mayar-worker.js", import.meta.url), "utf8");
const worker = (await import("data:text/javascript," + encodeURIComponent(src))).default;
const { privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048, privateKeyEncoding: { type: "pkcs8", format: "pem" }, publicKeyEncoding: { type: "spki", format: "pem" } });
const env = {
  WEBHOOK_KUNCI: "rahasia", MAYAR_API: "https://mayar.test", MAYAR_API_KEY: "x",
  FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ project_id: "p", client_email: "a@p", private_key: privateKey }),
  PRODUK: JSON.stringify({ link1: { paket: "1", harga: 20000, aksesLevel: { n5: true } } }),
};

let dunia, commits;
const res = (o, status = 200) => new Response(JSON.stringify(o), { status });
globalThis.fetch = async (url, init) => {
  url = String(url);
  if (url.startsWith("https://mayar.test")) return res({ data: dunia.trx });
  if (url.includes("oauth2")) return res({ access_token: "t" });
  if (url.includes("accounts:lookup")) return res({ users: [dunia.akun] });
  if (url.endsWith(":commit")) { commits.push(JSON.parse(init.body).writes); return res({}); }
  if (url.includes("/mayar_trx/")) return dunia.catatan ? res(dunia.catatan) : res({}, 404);
  return res({ updateTime: "t1", fields: dunia.siswa });
};
async function jalan(ubah = {}, kunci = "rahasia") {
  dunia = {
    trx: { status: "paid", amount: 20000, customer: { email: "A@x.com" }, paymentLink: { id: "link1" } },
    akun: { localId: "u1", emailVerified: true }, siswa: { role: { stringValue: "student" } }, catatan: null, ...ubah,
  };
  commits = [];
  const r = await worker.fetch(new Request("https://w.test/?k=" + kunci, { method: "POST", body: JSON.stringify({ data: { id: "trx-00000001" } }) }), env);
  return { status: r.status, body: await r.json() };
}

let r = await jalan();
assert.equal(r.body.ok, true);
const [siswa, catatan] = commits[0];
const hari = (Number(siswa.update.fields.memberSampai.integerValue) - Date.now()) / 86400000;
assert.ok(hari > 29.9 && hari <= 30);
assert.equal(siswa.update.fields.aksesLevel.mapValue.fields.n5.booleanValue, true);
assert.equal(catatan.currentDocument.exists, false);

const nanti = Date.now() + 10 * 86400000;
await jalan({ siswa: { memberSampai: { integerValue: String(nanti) } } });
assert.equal(Number(commits[0][0].update.fields.memberSampai.integerValue), nanti + 30 * 86400000);

assert.equal((await jalan({}, "salah")).status, 401);
await jalan({ catatan: { fields: { status: { stringValue: "aktif" } } } });
assert.equal(commits.length, 0, "transaksi yang sama tidak boleh diproses dua kali");
await jalan({ trx: { status: "unpaid" } });
assert.equal(commits.length, 0);
for (const [alasan, ubah] of [
  ["nominal kurang", { trx: { status: "paid", amount: 1000, customer: { email: "a@x.com" }, paymentLink: { id: "link1" } } }],
  ["email belum diverifikasi", { akun: { localId: "u1", emailVerified: false } }],
  ["akun staf", { siswa: { role: { stringValue: "guru" } } }],
]) {
  assert.equal((await jalan(ubah)).body.alasan, alasan);
  assert.equal(commits[0].length, 1, "hanya catatan, profil tidak diubah");
}
console.log("OK mayar-worker");
