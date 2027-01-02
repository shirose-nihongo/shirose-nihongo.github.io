#!/usr/bin/env node
/* =====================================================================
 * Memberi custom claim owner=true ke satu akun Firebase. Jalankan SEKALI
 * dari komputer lo. Email tidak disimpan di repo: diberikan sebagai argumen.
 *
 *   node tools/set-owner-claim.mjs <service-account.json> <email-akun-owner>
 *
 * service-account.json = file JSON dari Firebase Console → Project settings →
 * Service accounts → Generate new private key. JANGAN commit file itu.
 * Untuk mencabut: jalankan dengan argumen --cabut.
 * ===================================================================== */
import { readFileSync } from "node:fs";
import { createSign } from "node:crypto";

const [, , saPath, email, flag] = process.argv;
if (!saPath || !email) {
  console.error("Pakai: node tools/set-owner-claim.mjs <service-account.json> <email> [--cabut]");
  process.exit(1);
}
const cabut = flag === "--cabut";
const sa = JSON.parse(readFileSync(saPath, "utf8"));
const b64u = (buf) => Buffer.from(buf).toString("base64url");

async function accessToken() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64u(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64u(JSON.stringify({
    iss: sa.client_email,
    scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: "https://oauth2.googleapis.com/token", iat: now, exp: now + 3300,
  }));
  const sig = createSign("RSA-SHA256").update(head + "." + claim).sign(sa.private_key);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + head + "." + claim + "." + b64u(sig),
  });
  if (!r.ok) throw new Error("Token Google gagal: " + r.status);
  return (await r.json()).access_token;
}

const base = `https://identitytoolkit.googleapis.com/v1/projects/${sa.project_id}`;
const tok = await accessToken();
const auth = { Authorization: "Bearer " + tok, "Content-Type": "application/json" };

const cari = await fetch(base + "/accounts:lookup", { method: "POST", headers: auth, body: JSON.stringify({ email: [email] }) });
if (!cari.ok) throw new Error("Lookup gagal: " + cari.status);
const user = (await cari.json())?.users?.[0];
if (!user) throw new Error("Akun dengan email itu tidak ditemukan di project " + sa.project_id + ".");

const upd = await fetch(base + "/accounts:update", {
  method: "POST", headers: auth,
  body: JSON.stringify({ localId: user.localId, customAttributes: JSON.stringify(cabut ? {} : { owner: true }) }),
});
if (!upd.ok) throw new Error("Update claim gagal: " + upd.status + " " + (await upd.text()).slice(0, 200));
console.log(cabut ? "Claim owner dicabut." : "Claim owner=true terpasang. Logout lalu login ulang agar token baru dipakai.");
console.log("UID:", user.localId);
