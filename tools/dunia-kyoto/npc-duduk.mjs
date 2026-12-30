// Ekspor model 3D NPC (js/karakter-3d.js + karakter-rangka.js) berpose duduk / berdiri memegang tiang -> <keluar>/<id>-<pose>.glb, untuk penumpang di perjalanan.py.
// Jalankan: python3 -m http.server 8765, unduh paket three r180 (npm pack three@0.180.0), lalu node tools/dunia-kyoto/npc-duduk.mjs <keluar> <folder paket three> dewi:duduk kaito:tiang (atau hp, tiang2) ...
import fs from "fs"; import { createRequire } from "module";
const { chromium } = createRequire(import.meta.url)("playwright"), B = process.env.B || "http://localhost:8765/", [keluar, three, ...daftar] = process.argv.slice(2);
const br = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); fs.mkdirSync(keluar, { recursive: true });
const kerja = async () => {
  const pg = await br.newPage(); pg.on("pageerror", e => console.log("GALAT", e.message));
  await pg.route("**/addons/**", r => r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(three + "/examples/jsm/" + new URL(r.request().url()).pathname.split("/addons/")[1], "utf8").replace(/from 'three'/g, `from '${B}js/vendor/three.module.min.js'`) }));
  await pg.goto(B + "bio.html");
  while (daftar.length) {
    const [id, pose] = daftar.shift().split(":");
    const u = await pg.evaluate(async ([B, id, pose]) => {
      const K = await import(B + "js/karakter-3d.js"), R = await import(B + "js/karakter-rangka.js"), C = await import(B + "js/character.js"), P = await import(B + "js/dunia-npc.js"), { GLTFExporter } = await import(B + "addons/exporters/GLTFExporter.js");
      K.mutu(false); const k = P.busanaAda(id) ? P.karBusana(id, "siang") : P.lawanNpc(id).kar; if (k.equipped.pakaian === "gn_blouse_pita") k.equipped.pakaian = "kemeja_navy";   // lengan panjang: sambungan lengan rapi
      const g = await K.karakter3D(C, k.equipped, k.skinTone, { hairColor: k.hairColor, body: k.body }), r = R.rangka(g, (C.SKIN_TONES[k.skinTone] || C.SKIN_TONES.light).skin), [ka, ki] = r.lengan;
      if (pose === "duduk") { r.duduk(); ka.ke(-26, 122, 54); ki.ke(26, 122, 54); r.kepala(0, .12); }
      else if (pose === "hp") { r.duduk(); ka.ke(-16, 168, 60); ki.ke(18, 160, 58); r.kepala(0, .3); }
      else if (pose === "tiang") { ki.ke(66, 226, 16); ka.ke(-58, 122, 8); r.kepala(-.25, .05); }   // memegang tiang di kirinya
      else { ka.ke(-66, 226, 16); ki.ke(58, 122, 8); r.kepala(.3, .05); }
      g.children.filter(m => !m.visible).forEach(m => g.remove(m));
      const b = await new GLTFExporter().parseAsync(g, { binary: true }), a = new Uint8Array(b); let s = ""; for (let i = 0; i < a.length; i += 32768) s += String.fromCharCode(...a.subarray(i, i + 32768)); return btoa(s);
    }, [B, id, pose]);
    fs.writeFileSync(`${keluar}/${id}-${pose}.glb`, Buffer.from(u, "base64")); console.log(id, pose);
  }
};
await Promise.all([kerja(), kerja(), kerja()]); await br.close();
