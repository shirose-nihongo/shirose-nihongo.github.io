/* ========================================================================
   KOLEKSI COWOK (Des 2026): rambut berponi, poni cowok, baju keren (jas, koboi, hip hop,
   tentara), celana bootcut/kargo, sepatu boot, aksesori, TIPE BADAN (otot) & TATO.
   - Rambut cowok punya poni bawaan (ditandai data-fr). Kalau slot "poni" cowok dipakai,
     poni bawaan dibuang dan diganti poni pilihan.
   - Tipe badan & tato hanya terlihat saat LEPAS BAJU (pakaian = "shirtless").
   - Tato berwarna (tidak ada yang hitam).
   ======================================================================== */
import { H } from "./character-more.js?v=20261116m";
const { SK, build, outfit, pants, shoe } = H;

const r1 = (n) => Math.round(n * 10) / 10;
/* helai rambut berbentuk daun: akar (rx,ry) lebar w → ujung (tx,ty); bend = lengkung */
function lk(rx, ry, w, tx, ty, bend = 0) {
  const mx = (rx + tx) / 2, my = (ry + ty) / 2, dx = tx - rx, dy = ty - ry, L = Math.hypot(dx, dy) || 1;
  let sx = -dy / L, sy = dx / L; if (sx > 0) { sx = -sx; sy = -sy; }
  const k = w * 0.42, bx = mx + sx * -bend, by = my + sy * -bend;
  return `M${r1(rx - w / 2)} ${r1(ry)} Q${r1(bx + sx * k)} ${r1(by + sy * k)} ${r1(tx)} ${r1(ty)} Q${r1(bx - sx * k)} ${r1(by - sy * k)} ${r1(rx + w / 2)} ${r1(ry)}Z`;
}
const P = (d, c, fr) => `<path d="${d}" fill="${c}"${fr ? ' data-fr="1"' : ""}/>`;
const F = (c, locks) => locks.map(a => P(lk(...a), c, 1)).join("");   // poni (fringe) = kumpulan helai
/* kubah rambut: v = volume, hl = garis rambut di tengah dahi, sb = ujung cambang (y) */
const dome = (c, v = 6, hl = 98, sb = 136) => P(`M${r1(146 - v * .3)} ${sb} C${138 - v} 100 ${150 - v} ${58 - v} 200 ${55 - v} C${250 + v} ${58 - v} ${262 + v} 100 ${r1(254 + v * .3)} ${sb} L249 ${sb} C248 112 236 ${hl} 200 ${hl} C164 ${hl} 152 112 151 ${sb}Z`, c);
const line = (d, c = "#00000033", w = 1.4) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;

/* ---------- POni cowok (dipakai juga sebagai poni bawaan rambut) ---------- */
const FR = {
  curtain: (c) => F(c, [[188, 74, 26, 156, 122, 6], [182, 80, 22, 166, 118, 4], [176, 84, 20, 176, 112, 2], [212, 74, 26, 244, 122, -6], [218, 80, 22, 234, 118, -4], [224, 84, 20, 224, 112, -2], [196, 70, 10, 186, 98, 2], [204, 70, 10, 214, 98, -2]]),
  koma: (c) => F(c, [[214, 70, 40, 186, 118, -10], [232, 76, 26, 214, 116, -6], [178, 78, 26, 160, 112, 4], [246, 86, 18, 244, 122, -2], [160, 90, 14, 152, 118, 2]]) + P("M186 118 Q178 124 184 128 Q188 122 192 120Z", c, 1),
  lurus: (c) => F(c, [[158, 82, 18, 156, 114], [172, 78, 20, 170, 116], [186, 76, 20, 185, 117], [200, 75, 20, 200, 117], [214, 76, 20, 215, 117], [228, 78, 20, 230, 116], [242, 82, 18, 244, 114], [165, 82, 12, 163, 118, 1], [207, 78, 12, 208, 119, -1], [235, 80, 12, 237, 118, -1]]),
  samping: (c) => F(c, [[166, 72, 30, 214, 104, 8], [176, 74, 30, 232, 110, 8], [190, 76, 28, 248, 118, 6], [206, 78, 24, 256, 128, 4], [160, 80, 18, 170, 108, 4], [152, 90, 14, 156, 116, 2]]),
  jabrik: (c) => F(c, [[156, 86, 22, 148, 124, 2], [170, 80, 22, 166, 122, 0], [184, 76, 22, 182, 126, 2], [200, 74, 22, 200, 122, 0], [216, 76, 22, 220, 126, -2], [230, 80, 22, 236, 122, 0], [244, 86, 22, 254, 124, -2]]),
  emo: (c) => F(c, [[180, 72, 44, 236, 146, -12], [206, 74, 34, 252, 134, -8], [168, 80, 22, 160, 112, 4], [194, 74, 24, 214, 140, -6]]),
  acak: (c) => F(c, [[160, 84, 18, 150, 108, 4], [172, 78, 18, 172, 104, -3], [184, 76, 20, 190, 108, 3], [198, 74, 18, 200, 102, -2], [212, 76, 20, 216, 110, 2], [226, 78, 18, 232, 104, -4], [240, 84, 18, 250, 108, -2], [192, 80, 12, 182, 112, 3], [220, 80, 12, 224, 114, -2]]),
  wolf: (c) => F(c, [[172, 76, 24, 160, 120, 4], [190, 74, 24, 184, 118, 3], [206, 74, 22, 210, 120, -2], [224, 76, 24, 234, 118, -4], [242, 84, 18, 252, 128, -2], [158, 84, 18, 148, 128, 3]]),
  tengah: (c) => F(c, [[192, 72, 22, 162, 108, 6], [180, 78, 20, 158, 116, 3], [208, 72, 22, 238, 108, -6], [220, 78, 20, 242, 116, -3]]),
};

/* ---------- RAMBUT cowok ---------- */
const sideFade = (c) => `<path d="M146 136 C143 118 145 104 150 96 L156 98 C153 110 152 124 152 136Z" fill="${c}" opacity=".45"/><path d="M254 136 C257 118 255 104 250 96 L244 98 C247 110 248 124 248 136Z" fill="${c}" opacity=".45"/>`;
const HAIR = [
  ["two_block", "Two Block Korea + Poni Belah", "uncommon", (c = "#2b1a12") => dome(c, 8, 96, 132) + FR.curtain(c)],
  ["koma", "Comma Hair Korea", "rare", (c = "#1c1410") => dome(c, 8, 96, 132) + FR.koma(c)],
  ["side_part", "Side Part Rapi + Poni Samping", "common", (c = "#2a1810") => dome(c, 5, 98, 136) + FR.samping(c)],
  ["poni_lurus", "Mushroom Poni Lurus", "common", (c = "#3a2518") => dome(c, 9, 96, 140) + FR.lurus(c)],
  ["acak_tekstur", "Textured Crop Acak", "common", (c = "#2a1810") => dome(c, 6, 98, 134) + FR.acak(c)],
  ["wolf", "Wolf Cut Berlapis", "rare", (c = "#3b2a20") => P(lk(150, 120, 16, 136, 176, 6), c) + P(lk(250, 120, 16, 264, 176, -6), c) + P(lk(156, 130, 14, 148, 190, 2), c) + P(lk(244, 130, 14, 252, 190, -2), c) + dome(c, 10, 96, 150) + FR.wolf(c)],
  ["mullet", "Mullet Keren", "rare", (c = "#5b3a24") => P("M150 128 C146 160 148 190 158 214 L172 206 C164 186 162 160 164 134Z", c) + P("M250 128 C254 160 252 190 242 214 L228 206 C236 186 238 160 236 134Z", c) + dome(c, 7, 98, 140) + FR.acak(c)],
  ["undercut", "Undercut Slick Back", "uncommon", (c = "#1a1008") => sideFade(c) + P("M150 104 C146 70 168 48 200 46 C236 44 258 66 252 104 C246 92 236 86 222 84 C206 82 188 86 176 92 C164 96 156 100 150 104Z", c) + line("M168 64 C186 56 210 54 236 64 M164 76 C186 66 214 64 244 76 M170 88 C190 78 212 76 240 86", "#ffffff22", 2)],
  ["faux_hawk", "Faux Hawk Jabrik Tengah", "uncommon", (c = "#2a1810") => sideFade(c) + P("M160 100 L168 60 L178 76 L186 38 L196 64 L204 30 L212 64 L222 40 L226 76 L236 60 L240 100 C224 92 176 92 160 100Z", c)],
  ["anime_hero", "Anime Hero Jabrik", "epic", (c = "#1f3a68") => P("M146 132 L118 100 L146 96 L124 66 L158 72 L150 40 L180 60 L190 26 L206 56 L226 28 L232 62 L262 44 L252 76 L284 72 L258 98 L286 106 L254 132 L249 132 C248 112 236 96 200 96 C164 96 152 112 151 132Z", c) + dome(c, 8, 96, 132) + FR.jabrik(c)],
  ["gondrong", "Gondrong Belah Tengah", "rare", (c = "#24160e") => P("M148 112 C136 150 138 190 146 216 L170 210 C162 180 160 150 162 124Z", c) + P("M252 112 C264 150 262 190 254 216 L230 210 C238 180 240 150 238 124Z", c) + dome(c, 8, 96, 150) + FR.tengah(c)],
  ["samurai", "Samurai Topknot", "epic", (c = "#14100c") => `<ellipse cx="200" cy="44" rx="16" ry="13" fill="${c}"/>` + P("M188 54 L212 54 L210 64 L190 64Z", c) + dome(c, 3, 100, 138) + P(lk(168, 86, 10, 158, 150, 6), c, 1) + P(lk(232, 86, 10, 242, 150, -6), c, 1) + `<rect x="190" y="50" width="20" height="5" rx="2" fill="#dc2626"/>`],
  ["keriting", "Keriting Kriwil", "uncommon", (c = "#2b1a12") => [[156, 96], [168, 78], [186, 66], [206, 62], [226, 68], [242, 82], [250, 100], [150, 116], [252, 120]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="16" fill="${c}"/>`).join("") + dome(c, 6, 100, 132) + [[164, 104], [182, 98], [200, 96], [218, 98], [236, 104]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" data-fr="1"/>`).join("")],
  ["afro", "Afro Hip Hop", "rare", (c = "#1a0f0a") => P("M140 146 C96 124 98 34 200 20 C302 34 304 124 260 146 L251 140 C250 112 238 96 200 96 C162 96 150 112 149 140Z", c) + [150, 175, 200, 225, 250, 275, 300, 325, 350, 375, 30].map(a => { const t = a * Math.PI / 180; return `<circle cx="${r1(200 + 84 * Math.cos(t))}" cy="${r1(84 + 60 * Math.sin(t))}" r="15" fill="${c}"/>`; }).join("") + F(c, [[164, 92, 22, 158, 112, 2], [184, 90, 22, 182, 108], [204, 90, 22, 206, 108], [224, 90, 22, 230, 110], [242, 94, 18, 246, 114, -2]])],
  ["dreadlock", "Dreadlocks Rasta", "epic", (c = "#2b1a12") => [146, 156, 166, 234, 244, 254].map((x, i) => `<rect x="${x - 5}" y="104" width="10" height="${96 + (i % 3) * 14}" rx="5" fill="${c}"/>`).join("") + dome(c, 8, 98, 136) + [160, 174, 188, 212, 226, 240].map((x, i) => `<rect x="${x - 4}" y="84" width="8" height="${30 + (i % 2) * 8}" rx="4" fill="${c}" data-fr="1"/>`).join("") + [[146, 186], [166, 170], [244, 196], [234, 176]].map(([x, y]) => `<rect x="${x - 6}" y="${y}" width="12" height="5" rx="2" fill="#f59e0b"/>`).join("")],
  ["cepak", "Cepak Tentara (Crew Cut)", "common", (c = "#2a1810") => P("M148 112 C146 80 166 62 200 60 C234 62 254 80 252 112 C246 102 236 96 222 95 L200 94 L178 95 C164 96 154 102 148 112Z", c) + sideFade(c)],
  ["emo", "Emo Poni Panjang", "rare", (c = "#111827") => P(lk(150, 120, 18, 142, 172, 4), c) + P(lk(250, 120, 18, 258, 172, -4), c) + dome(c, 8, 96, 150) + FR.emo(c)],
];

/* daftar poni cowok untuk slot "poni" */
const PONI = [
  ["curtain", "Poni Belah Tengah (Curtain)", "common", FR.curtain],
  ["koma", "Poni Koma Korea", "common", FR.koma],
  ["lurus", "Poni Lurus Rata", "common", FR.lurus],
  ["samping", "Poni Samping Menyapu", "common", FR.samping],
  ["jabrik", "Poni Jabrik Anime", "uncommon", FR.jabrik],
  ["acak", "Poni Acak Bertekstur", "common", FR.acak],
  ["wolf", "Poni Wolf Berlapis", "uncommon", FR.wolf],
  ["emo", "Poni Emo Tutup Mata", "uncommon", FR.emo],
  ["tengah", "Poni Belah Tengah Tipis", "common", FR.tengah],
].map(([id, n, r, fn]) => [id, n, r, (c = "#2a1810") => fn(c), { harga: 1000, _rp: 1 }]);


/* ======================= PAKAIAN COWOK ======================= */
const TORSO = "M135 200 Q200 180 265 200 L270 345 L130 345 Z";   // path ini dibaca weapon-anim untuk warna lengan
const SLV_L = "M135 205 Q110 240 115 300 L135 330 L145 325 L140 295 Q145 240 155 215 Z", SLV_R = "M265 205 Q290 240 285 300 L265 330 L255 325 L260 295 Q255 240 245 215 Z";
const HANDS = `<circle cx="123" cy="325" r="11" fill="${SK}"/><circle cx="277" cy="325" r="11" fill="${SK}"/>`;
const base = (sleeve, d, body) => `<path d="${TORSO}" fill="${sleeve}" stroke="${d}" stroke-width="2"/><path d="${SLV_L}" fill="${sleeve}" stroke="${d}" stroke-width="2"/><path d="${SLV_R}" fill="${sleeve}" stroke="${d}" stroke-width="2"/>${HANDS}` + (body ? `<path d="${TORSO}" fill="${body}" stroke="${d}" stroke-width="2"/>` : "");
const btn = (ys, c = "#111827", x = 200, r = 2.6) => ys.map(y => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join("");
const star5 = (x, y, r, f, st = "none") => { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .42 : r; p.push(r1(x + rr * Math.cos(a)) + " " + r1(y + rr * Math.sin(a))); } return `<path d="M${p.join(" L")}Z" fill="${f}" stroke="${st}" stroke-width="1"/>`; };
/* jas: c = warna jas, sh = kemeja, tie = dasi ('bow' = dasi kupu-kupu), lap = warna kerah satin, vest = rompi dalam */
function jas(o) {
  const { c, d = "#00000066", sh = "#ffffff", tie = "#1d4ed8", lap = c, vest = "", pin = "" } = o;
  let s = base(c, d);
  s += `<path d="M178 196 L200 262 L222 196 Z" fill="${sh}"/>`;
  if (vest) s += `<path d="M180 214 L200 262 L220 214 L226 330 L174 330Z" fill="${vest}" stroke="${d}" stroke-width="1.5"/>` + btn([276, 296, 316], "#e5e7eb", 200, 2);
  if (tie === "bow") s += `<path d="M200 206 L186 198 L186 214Z M200 206 L214 198 L214 214Z" fill="#111827"/><circle cx="200" cy="206" r="3.4" fill="#000"/>`;
  else if (tie) s += `<path d="M195 202 L205 202 L203 210 L197 210Z" fill="${tie}"/><path d="M197 210 L203 210 L208 250 L200 260 L192 250Z" fill="${tie}" stroke="#00000033" stroke-width="1"/>`;
  s += `<path d="M178 196 L160 214 L172 226 L164 236 L200 290 Z" fill="${lap}" stroke="${d}" stroke-width="1.6"/><path d="M222 196 L240 214 L228 226 L236 236 L200 290 Z" fill="${lap}" stroke="${d}" stroke-width="1.6"/>`;
  s += btn([300, 322], "#00000088") + `<path d="M232 252 L252 250" stroke="${d}" stroke-width="2"/>`;
  s += pin || `<path d="M234 250 l6 -8 l4 8 l4 -7 l3 7Z" fill="#fff" opacity=".9"/>`;
  return s;
}
/* kemeja kotak-kotak (flanel) */
const plaid = (c, c2, d) => { let s = base(c, d); for (let x = 140; x < 268; x += 18) s += `<rect x="${x}" y="198" width="6" height="146" fill="${c2}" opacity=".45"/>`; for (let y = 210; y < 345; y += 18) s += `<rect x="131" y="${y}" width="138" height="6" fill="${c2}" opacity=".45"/>`; return s + `<path d="M182 196 L200 214 L218 196" fill="none" stroke="${d}" stroke-width="3"/>` + btn([230, 260, 290, 320], "#f8fafc", 200, 2.2); };
const camoBlots = (c1, c2, c3) => [[150, 222, c1], [186, 236, c2], [232, 218, c3], [246, 270, c1], [170, 290, c3], [214, 304, c2], [152, 330, c2], [238, 330, c3], [200, 268, c1]].map(([x, y, f], i) => `<ellipse cx="${x}" cy="${y}" rx="${14 + (i % 3) * 4}" ry="${8 + (i % 2) * 3}" fill="${f}" transform="rotate(${(i * 37) % 60 - 30} ${x} ${y})"/>`).join("");
const camo = (c, c1, c2, c3, d) => base(c, d) + `<g clip-path="url(#cw_torso)">${camoBlots(c1, c2, c3)}</g>`;
const TORSO_CLIP = `<defs><clipPath id="cw_torso"><path d="${TORSO}"/></clipPath></defs>`;
const OUT = [
  /* --- JAS --- */
  ["jas_tuxedo", "Tuxedo Hitam Dasi Kupu-kupu", "epic", () => jas({ c: "#111827", d: "#000", lap: "#1f2937", tie: "bow", pin: `<path d="M236 248 h14 v4 h-14z" fill="#f8fafc"/>` })],
  ["jas_abu", "Jas Abu Three-Piece", "rare", () => jas({ c: "#6b7280", d: "#374151", tie: "#1e3a8a", vest: "#4b5563" })],
  ["jas_putih", "Jas Putih Pesta + Mawar", "rare", () => jas({ c: "#f8fafc", d: "#94a3b8", sh: "#111827", tie: "", lap: "#e5e7eb", pin: `<circle cx="240" cy="244" r="6" fill="#dc2626"/><circle cx="240" cy="244" r="2.6" fill="#991b1b"/><path d="M240 250 l-4 8" stroke="#16a34a" stroke-width="2"/>` })],
  ["jas_maroon", "Jas Velvet Maroon", "epic", () => jas({ c: "#7f1d1d", d: "#450a0a", lap: "#111827", sh: "#111827", tie: "bow" })],
  ["jas_biru_slim", "Jas Biru Slim Fit", "uncommon", () => jas({ c: "#1d4ed8", d: "#1e3a8a", tie: "#facc15" })],
  /* --- KOBOI --- */
  ["koboi_rompi", "Kemeja Koboi + Rompi Kulit", "rare", () => plaid("#b91c1c", "#1f2937", "#450a0a") + `<path d="M135 202 Q150 196 178 196 L192 262 L184 342 L132 342 Z" fill="#7c4a21" stroke="#3d2410" stroke-width="2"/><path d="M265 202 Q250 196 222 196 L208 262 L216 342 L268 342 Z" fill="#7c4a21" stroke="#3d2410" stroke-width="2"/><path d="M142 282 h30 M228 282 h30" stroke="#d6a363" stroke-width="2" stroke-dasharray="3 3"/>` + star5(160, 250, 10, "#facc15", "#a16207")],
  ["koboi_denim", "Kemeja Denim Koboi + Bandana", "uncommon", () => base("#3b6ea5", "#1e3a5f") + `<path d="M135 214 Q168 226 200 218 Q232 226 265 214" fill="none" stroke="#bfdbfe" stroke-width="2" stroke-dasharray="4 3"/>` + btn([236, 262, 288, 314], "#e5e7eb", 200, 2.2) + `<path d="M176 194 Q200 206 224 194 L216 214 L200 232 L184 214Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="1.6"/><g fill="#fff"><circle cx="192" cy="208" r="1.6"/><circle cx="208" cy="208" r="1.6"/><circle cx="200" cy="220" r="1.6"/></g>`],
  ["koboi_suede", "Jaket Suede Rumbai Koboi", "epic", () => base("#c08a50", "#7c4a21") + `<path d="M180 196 L200 222 L220 196" fill="#f8fafc"/><path d="M200 222 V342" stroke="#7c4a21" stroke-width="2"/>` + [0, 1].map(k => { let f = ""; for (let i = 0; i < 9; i++) { const x = k ? 214 + i * 6 : 140 + i * 6; f += `<path d="M${x} 238 l-2 18" stroke="#a0703c" stroke-width="2.4"/>`; } return f; }).join("") + `<path d="M138 236 H190 M210 236 H262" stroke="#7c4a21" stroke-width="3"/>` + star5(234, 270, 7, "#e5e7eb", "#9ca3af")],
  ["koboi_poncho", "Poncho Koboi Gurun", "rare", () => base("#f5e6c8", "#a8854a") + `<path d="M120 214 Q200 176 280 214 L268 300 L200 318 L132 300Z" fill="#b45309" stroke="#78350f" stroke-width="2"/><path d="M128 246 L272 246 M130 270 L270 270" stroke="#fde68a" stroke-width="5"/><path d="M130 258 L270 258" stroke="#166534" stroke-width="3"/><path d="M180 196 Q200 210 220 196" fill="none" stroke="#78350f" stroke-width="3"/>`],
  /* --- HIP HOP --- */
  ["hiphop_jersey", "Jersey Basket Oversize #23", "uncommon", () => base(SK, "#00000000") + `<path d="M156 198 Q200 230 244 198 L262 208 Q258 236 272 254 L276 350 L124 350 L128 254 Q142 236 138 208Z" fill="#dc2626" stroke="#7f1d1d" stroke-width="2"/><path d="M156 198 Q200 230 244 198" fill="none" stroke="#fde047" stroke-width="5"/><path d="M138 208 Q142 236 128 254 M262 208 Q258 236 272 254" fill="none" stroke="#fde047" stroke-width="4"/><text x="200" y="300" text-anchor="middle" font-size="44" font-weight="900" fill="#fff" stroke="#7f1d1d" stroke-width="2" font-family="Arial,sans-serif">23</text>`],
  ["hiphop_rantai", "Kaos Oversize + Rantai Emas", "rare", () => base("#111827", "#000") + `<path d="M128 330 L272 330 L274 352 L126 352Z" fill="#111827"/><path d="M174 198 Q200 268 226 198" fill="none" stroke="#facc15" stroke-width="5" stroke-dasharray="5 2"/><circle cx="200" cy="270" r="15" fill="#facc15" stroke="#a16207" stroke-width="2.4"/>` + star5(200, 270, 9, "#fef9c3")],
  ["hiphop_hoodie", "Hoodie Graffiti Oversize", "rare", () => base("#7c3aed", "#4c1d95") + `<path d="M160 200 Q200 150 240 200 Q230 190 200 190 Q170 190 160 200 Z" fill="#4c1d95"/><path d="M190 204 V240 M210 204 V240" stroke="#e5e7eb" stroke-width="2.4"/><path d="M150 252 Q172 236 190 256 Q210 236 232 252 Q246 262 240 276 L156 276 Q144 266 150 252Z" fill="#22d3ee"/><path d="M162 276 v14 M184 276 v20 M210 276 v10 M232 276 v16" stroke="#22d3ee" stroke-width="4" stroke-linecap="round"/><text x="196" y="270" text-anchor="middle" font-size="16" font-weight="900" fill="#f472b6" font-family="Arial,sans-serif" transform="rotate(-6 196 266)">YO!</text><path d="M160 300 L240 300 L234 330 L166 330 Z" fill="#4c1d95" opacity=".6"/>`],
  ["hiphop_varsity", "Jaket Varsity Letterman", "rare", () => base("#f8fafc", "#94a3b8", "#1d4ed8") + `<path d="M182 196 Q200 210 218 196" fill="none" stroke="#fde047" stroke-width="5"/><path d="M131 336 H269" stroke="#fde047" stroke-width="7"/><path d="M200 200 V336" stroke="#1e3a8a" stroke-width="2"/>` + btn([230, 256, 282, 308], "#f8fafc", 200, 3) + `<text x="166" y="262" text-anchor="middle" font-size="30" font-weight="900" fill="#fde047" stroke="#f8fafc" stroke-width="1.6" font-family="Georgia,serif">S</text>`],
  ["hiphop_tracksuit", "Tracksuit Retro Hijau", "uncommon", () => base("#15803d", "#14532d") + `<path d="M200 196 V345" stroke="#e5e7eb" stroke-width="3"/><path d="M180 196 L200 212 L220 196" fill="none" stroke="#f8fafc" stroke-width="4"/><path d="M138 214 L134 340 M262 214 L266 340" stroke="#f8fafc" stroke-width="5"/><path d="M144 214 L140 340 M256 214 L260 340" stroke="#f8fafc" stroke-width="2"/>`],
  /* --- TENTARA --- */
  ["tentara_rompi", "Rompi Taktis Tentara", "epic", () => TORSO_CLIP + camo("#556b2f", "#3f4f22", "#8fa05a", "#2b3815", "#2b3815") + `<path d="M144 204 Q172 196 184 198 L188 342 L136 342 Z" fill="#4b5320" stroke="#262a10" stroke-width="2"/><path d="M256 204 Q228 196 216 198 L212 342 L264 342 Z" fill="#4b5320" stroke="#262a10" stroke-width="2"/><path d="M184 252 H216 M184 296 H216" stroke="#262a10" stroke-width="5"/>` + [[146, 262], [166, 262], [214, 262], [234, 262], [146, 300], [234, 300]].map(([x, y]) => `<rect x="${x}" y="${y}" width="18" height="24" rx="3" fill="#5c6b2a" stroke="#262a10" stroke-width="1.6"/><path d="M${x} ${y + 7} h18" stroke="#262a10" stroke-width="1.4"/>`).join("") + `<rect x="224" y="214" width="26" height="16" rx="2" fill="#b91c1c" stroke="#262a10" stroke-width="1"/><rect x="224" y="222" width="26" height="8" fill="#f8fafc"/><rect x="152" y="212" width="8" height="30" rx="2" fill="#262a10"/><path d="M156 212 v-12" stroke="#262a10" stroke-width="2"/>`],
  ["tentara_loreng", "Seragam Loreng Army", "rare", () => TORSO_CLIP + camo("#6b7d3a", "#4b5320", "#a3a86b", "#3b2f1e", "#2b3815") + `<path d="M180 196 L200 216 L220 196" fill="none" stroke="#2b3815" stroke-width="3"/><rect x="150" y="236" width="30" height="22" rx="3" fill="none" stroke="#2b3815" stroke-width="2"/><rect x="220" y="236" width="30" height="22" rx="3" fill="none" stroke="#2b3815" stroke-width="2"/><rect x="224" y="226" width="22" height="6" fill="#f8fafc" stroke="#2b3815" stroke-width=".8"/>` + btn([230, 260, 290, 320], "#2b3815", 200, 2.2)],
  ["tentara_dogtag", "Kaos Army + Dog Tag", "uncommon", () => base("#4b5320", "#262a10") + `<path d="M180 198 Q200 250 220 198" fill="none" stroke="#d1d5db" stroke-width="2" stroke-dasharray="2 2"/><rect x="192" y="246" width="12" height="18" rx="3" fill="#e5e7eb" stroke="#6b7280" stroke-width="1.2" transform="rotate(-8 198 255)"/><rect x="198" y="248" width="12" height="18" rx="3" fill="#cbd5e1" stroke="#6b7280" stroke-width="1.2" transform="rotate(10 204 257)"/>`],
  ["tentara_pilot", "Jaket Pilot Bomber MA-1", "epic", () => base("#4d5d3a", "#26361b") + `<path d="M172 194 Q200 212 228 194 L226 206 Q200 222 174 206Z" fill="#7c4a21"/><path d="M200 210 V340" stroke="#26361b" stroke-width="2.4"/><path d="M131 334 H269" stroke="#26361b" stroke-width="8"/><rect x="146" y="236" width="20" height="8" rx="2" fill="#f97316"/><circle cx="240" cy="246" r="11" fill="#1e3a8a" stroke="#f8fafc" stroke-width="2"/>` + star5(240, 246, 6, "#f8fafc")],
  /* --- KEREN LAIN --- */
  ["flanel_biru", "Kemeja Flanel Kotak Biru", "common", () => plaid("#1e40af", "#111827", "#172554")],
  ["hawaii", "Kemeja Hawaii Pantai", "common", () => base("#0ea5e9", "#075985") + [[156, 230], [226, 220], [190, 270], [240, 290], [160, 312], [210, 326]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-6" rx="4" ry="6" fill="#fde047" transform="rotate(${a})"/>`).join("")}<circle r="2.6" fill="#f97316"/></g>`).join("") + `<path d="M178 196 L200 226 L222 196" fill="#f5d4b3"/><path d="M200 226 V342" stroke="#075985" stroke-width="2"/>`],
  ["kulit_rider", "Jaket Kulit Rider Rantai", "epic", () => base("#1c1917", "#000") + `<path d="M176 196 L200 236 L224 196" fill="#f8fafc"/><path d="M168 200 L212 342" stroke="#a1a1aa" stroke-width="3"/><path d="M152 206 L178 196 L176 240 L152 250Z M248 206 L222 196 L224 240 L248 250Z" fill="#292524" stroke="#000" stroke-width="1.6"/><path d="M226 300 Q246 316 266 300" fill="none" stroke="#d4d4d8" stroke-width="3" stroke-dasharray="4 2"/>` + btn([212, 236], "#d4d4d8", 160, 2) + btn([212, 236], "#d4d4d8", 240, 2)],
  ["trench", "Trench Coat Detektif", "legendary", () => base("#a16207", "#713f12") + `<path d="M178 196 L200 240 L222 196" fill="#f8fafc"/><path d="M170 200 L150 222 L164 232 L156 240 L198 300 Z M230 200 L250 222 L236 232 L244 240 L202 300 Z" fill="#b45309" stroke="#713f12" stroke-width="1.6"/><path d="M131 300 H269" stroke="#713f12" stroke-width="8"/><rect x="190" y="294" width="20" height="12" rx="2" fill="none" stroke="#fde68a" stroke-width="2.4"/>` + btn([256, 278, 318], "#713f12", 184, 3) + btn([256, 278, 318], "#713f12", 216, 3)],
].map(([id, n, r, fn]) => [id, n, r, () => fn()]);

/* ======================= CELANA COWOK ======================= */
/* bootcut: pas di paha, melebar di bawah (menutupi sepatu boot) */
function bootcut(o) {
  const { c, d = "#00000066", c2 = "#e0b15c", buckle = "" } = o; const sw = `fill="${c}" stroke="${d}" stroke-width="1.8"`;
  let s = `<path d="M164 336 H236 L234 380 L229 418 L238 458 L203 458 L201 380 L199 380 L197 458 L162 458 L171 418 L166 380 Z" ${sw}/>`;
  s += `<path d="M200 372 V455" stroke="${d}" stroke-width="1.6"/><path d="M170 350 Q178 362 190 352 M230 350 Q222 362 210 352" fill="none" stroke="${c2}" stroke-width="1.4" stroke-dasharray="3 2"/>`;
  s += `<path d="M166 455 H197 M203 455 H236" stroke="${c2}" stroke-width="1.4" stroke-dasharray="3 2"/><rect x="164" y="336" width="72" height="9" fill="#5b3a1e" opacity=".9"/>`;
  s += buckle || `<rect x="192" y="335" width="16" height="11" rx="2" fill="#d1d5db" stroke="#6b7280" stroke-width="1"/>`;
  return s;
}
const BUCKLE = `<ellipse cx="200" cy="340" rx="13" ry="8" fill="#facc15" stroke="#a16207" stroke-width="1.6"/>` + star5(200, 340, 5, "#fef3c7");
function baggy(o) {   // celana hip hop gombrong, melorot (karet boxer kelihatan)
  const { c, d = "#00000066", box = "#ef4444", st = "" } = o;
  let s = `<rect x="160" y="328" width="80" height="12" rx="3" fill="${box}" stroke="#00000044" stroke-width="1"/><path d="M162 330 H238" stroke="#fff" stroke-width="1.6" opacity=".7"/>`;
  s += `<path d="M158 338 H242 L246 380 L244 458 L203 458 L200 384 L197 458 L156 458 L154 380 Z" fill="${c}" stroke="${d}" stroke-width="1.8"/>`;
  s += `<path d="M162 404 q16 6 32 0 M206 404 q16 6 32 0 M162 432 q16 6 32 0 M206 432 q16 6 32 0" stroke="${d}" stroke-width="1.4" fill="none" opacity=".6"/>`;
  if (st === "cargo") s += `<rect x="156" y="386" width="20" height="24" rx="3" fill="${d}" opacity=".35"/><rect x="224" y="386" width="20" height="24" rx="3" fill="${d}" opacity=".35"/>`;
  return s;
}
function cargo(o) {   // kargo taktis: kantong besar + tali
  const { c, d = "#00000066", c2 } = o;
  let s = pants({ c, d, w: 4, st: c2 ? "camo" : "", c2 });
  s += `<rect x="160" y="384" width="26" height="28" rx="3" fill="${c}" stroke="${d}" stroke-width="1.6"/><path d="M160 392 h26" stroke="${d}" stroke-width="1.6"/><rect x="214" y="384" width="26" height="28" rx="3" fill="${c}" stroke="${d}" stroke-width="1.6"/><path d="M214 392 h26" stroke="${d}" stroke-width="1.6"/>`;
  s += `<path d="M163 444 H197 M203 444 H237" stroke="${d}" stroke-width="3"/>`;
  return s;
}
const PANTS = [
  ["bootcut_biru", "Jeans Bootcut Biru", "uncommon", () => bootcut({ c: "#3b6ea5", d: "#1e3a5f" })],
  ["bootcut_hitam", "Jeans Bootcut Hitam", "uncommon", () => bootcut({ c: "#27272a", d: "#000", c2: "#a1a1aa" })],
  ["bootcut_koboi", "Bootcut Koboi + Gesper Emas", "rare", () => bootcut({ c: "#1e40af", d: "#172554", buckle: BUCKLE })],
  ["bootcut_kulit", "Bootcut Kulit Cokelat Koboi", "epic", () => bootcut({ c: "#7c4a21", d: "#3d2410", c2: "#d6a363", buckle: BUCKLE })],
  ["kargo_hitam", "Celana Kargo Hitam", "uncommon", () => cargo({ c: "#27272a", d: "#000" })],
  ["kargo_krem", "Celana Kargo Krem Taktis", "uncommon", () => cargo({ c: "#c8b48a", d: "#7a6a45" })],
  ["kargo_loreng", "Kargo Loreng Tentara", "rare", () => cargo({ c: "#556b2f", d: "#2b3815", c2: "#8fa05a" })],
  ["kargo_abu", "Celana Kargo Abu Urban", "common", () => cargo({ c: "#6b7280", d: "#374151" })],
  ["baggy_biru", "Jeans Baggy Hip Hop", "uncommon", () => baggy({ c: "#3b82f6", d: "#1e3a8a" })],
  ["baggy_hitam", "Baggy Hitam Hip Hop", "rare", () => baggy({ c: "#18181b", d: "#000", box: "#facc15", st: "cargo" })],
  ["bahan_hitam", "Celana Bahan Jas Hitam", "common", () => pants({ c: "#111827", d: "#000" }) + `<path d="M183 346 V452 M217 346 V452" stroke="#374151" stroke-width="1.2"/>`],
  ["bahan_abu", "Celana Bahan Jas Abu", "common", () => pants({ c: "#6b7280", d: "#374151" }) + `<path d="M183 346 V452 M217 346 V452" stroke="#9ca3af" stroke-width="1.2"/>`],
];

/* ======================= SEPATU COWOK ======================= */
const twin = (f) => f(163) + f(197);
function boot(o) {   // pusat kaki x+20 (kiri 183, kanan 217); lebar kaki 38 agar sepasang tidak bertumpuk
  const { c, d = "#00000088", st = "koboi", c2 = "#d6a363", h = 30 } = o; const sw = `fill="${c}" stroke="${d}" stroke-width="1.6"`;
  if (st === "koboi") return twin(x => `<path d="M${x + 6} ${452 - h} L${x + 13} ${457 - h} L${x + 20} ${451 - h} L${x + 27} ${457 - h} L${x + 34} ${452 - h} L${x + 34} 452 L${x + 39} 459 Q${x + 20} 469 ${x + 1} 461 L${x + 6} 452Z" ${sw}/><path d="M${x + 12} ${462 - h} q8 9 0 18 M${x + 28} ${462 - h} q-8 9 0 18" stroke="${c2}" stroke-width="1.6" fill="none"/><path d="M${x + 6} 448 H${x + 34}" stroke="${c2}" stroke-width="1.2" stroke-dasharray="2 2"/><rect x="${x + 26}" y="461" width="9" height="6" fill="${d}"/>` + (o.spur ? `<circle cx="${x + 38}" cy="457" r="3.6" fill="none" stroke="#d1d5db" stroke-width="1.6"/>` : ""));
  if (st === "army") return twin(x => `<rect x="${x + 4}" y="${452 - h}" width="32" height="${h + 4}" rx="4" ${sw}/><path d="M${x + 1} 452 H${x + 39} L${x + 40} 462 Q${x + 20} 467 ${x} 462Z" ${sw}/><rect x="${x}" y="461" width="40" height="5" rx="1.5" fill="${d}"/>` + [0, 1, 2, 3, 4].map(i => `<path d="M${x + 14} ${456 - h + i * 6} l12 4 M${x + 26} ${456 - h + i * 6} l-12 4" stroke="${c2}" stroke-width="1.6"/>`).join(""));
  if (st === "kerja") return twin(x => `<path d="M${x + 4} ${452 - h} H${x + 36} L${x + 37} 452 L${x + 40} 461 Q${x + 20} 468 ${x} 461 L${x + 3} 452Z" ${sw}/><path d="M${x + 4} ${456 - h} H${x + 36}" stroke="${c2}" stroke-width="4"/><rect x="${x}" y="461" width="40" height="6" rx="2" fill="#78350f"/>` + [0, 1, 2].map(i => `<circle cx="${x + 14}" cy="${462 - h + i * 8}" r="1.6" fill="#fde68a"/><circle cx="${x + 26}" cy="${462 - h + i * 8}" r="1.6" fill="#fde68a"/>`).join(""));
  if (st === "chelsea") return twin(x => `<path d="M${x + 5} ${452 - h} H${x + 35} L${x + 36} 452 L${x + 40} 460 Q${x + 20} 467 ${x} 461 L${x + 4} 452Z" ${sw}/><path d="M${x + 8} ${452 - h} q12 15 24 0" fill="${c2}"/><rect x="${x}" y="461" width="40" height="5" rx="2" fill="${d}"/>`);
  return "";
}
const SHOES = [
  ["boot_koboi", "Boots Koboi Cokelat", "uncommon", () => boot({ c: "#92400e", d: "#451a03" })],
  ["boot_koboi_hitam", "Boots Koboi Hitam Taji", "rare", () => boot({ c: "#1c1917", d: "#000", c2: "#facc15", spur: 1 })],
  ["boot_koboi_ular", "Boots Koboi Kulit Ular", "epic", () => boot({ c: "#a3a34a", d: "#4d4d1a", c2: "#fef08a", spur: 1 }) + twin(x => `<path d="M${x + 8} 432 l6 4 6 -4 6 4 6 -4 M${x + 8} 442 l6 4 6 -4 6 4 6 -4" stroke="#4d4d1a" stroke-width="1.4" fill="none"/>`)],
  ["boot_army", "Boots Tentara (Combat)", "uncommon", () => boot({ c: "#1f2937", d: "#000", st: "army", c2: "#9ca3af", h: 34 })],
  ["boot_army_gurun", "Boots Tentara Gurun", "rare", () => boot({ c: "#c8a46e", d: "#7a5c2e", st: "army", c2: "#5c4520", h: 34 })],
  ["boot_kerja", "Boots Kerja Kuning (Work Boots)", "uncommon", () => boot({ c: "#d4a253", d: "#7a5420", st: "kerja", c2: "#6b4a1c", h: 24 })],
  ["chelsea", "Chelsea Boots Hitam", "rare", () => boot({ c: "#18181b", d: "#000", st: "chelsea", c2: "#52525b", h: 24 })],
  ["pantofel", "Sepatu Pantofel Kilap", "common", () => twin(x => `<path d="M${x + 1} 452 Q${x + 20} 446 ${x + 39} 452 L${x + 41} 462 Q${x + 20} 468 ${x - 1} 462Z" fill="#111827" stroke="#000" stroke-width="1.6"/><path d="M${x + 6} 454 q8 -3 14 0" stroke="#fff" stroke-width="2" opacity=".6"/>`)],
  ["basket_retro", "Sneakers Basket Retro High", "rare", () => H.shoe({ c: "#f8fafc", d: "#111827", st: "high", c2: "#dc2626" }) + twin(x => `<path d="M${x + 2} 440 Q${x + 22} 452 ${x + 40} 446" stroke="#dc2626" stroke-width="5" fill="none"/><rect x="${x - 2}" y="461" width="44" height="4" fill="#dc2626"/>`)],
  ["slip_on_catur", "Slip-on Kotak Catur", "common", () => twin(x => `<path d="M${x} 448 L${x + 40} 448 L${x + 42} 465 L${x - 2} 465Z" fill="#f8fafc" stroke="#111827" stroke-width="1.6"/>` + [0, 1, 2, 3, 4].map(i => `<rect x="${x + 2 + i * 8}" y="${450 + (i % 2) * 5}" width="4" height="5" fill="#111827"/><rect x="${x + 6 + i * 8}" y="${455 - (i % 2) * 5}" width="4" height="5" fill="#111827"/>`).join("") + `<rect x="${x - 2}" y="461" width="44" height="4" fill="#e5e7eb"/>`)],
];

/* ======================= AKSESORI COWOK ======================= */
const ACC = [
  ["topi_koboi", "Topi Koboi Cokelat", "uncommon", () => `<path d="M163 88 Q160 50 200 48 Q240 50 237 88Z" fill="#92400e"/><path d="M180 52 Q200 62 220 52" stroke="#451a03" stroke-width="2" fill="none"/><path d="M164 80 Q200 90 236 80 L237 88 Q200 98 163 88Z" fill="#451a03"/><path d="M130 86 Q148 74 165 86 Q200 98 235 86 Q252 74 270 86 Q256 104 200 100 Q144 104 130 86Z" fill="#a0522d" stroke="#451a03" stroke-width="2"/>`],
  ["topi_koboi_hitam", "Topi Koboi Hitam Sheriff", "rare", () => `<path d="M163 88 Q160 50 200 48 Q240 50 237 88Z" fill="#1c1917"/><path d="M164 80 Q200 90 236 80 L237 88 Q200 98 163 88Z" fill="#a16207"/><path d="M130 86 Q148 74 165 86 Q200 98 235 86 Q252 74 270 86 Q256 104 200 100 Q144 104 130 86Z" fill="#292524" stroke="#000" stroke-width="2"/>` + star5(200, 70, 9, "#facc15", "#a16207")],
  ["snapback", "Topi Snapback Hip Hop", "common", () => `<path d="M150 98 Q148 56 200 54 Q252 56 250 98Z" fill="#111827"/><path d="M146 96 H254 L258 106 H142Z" fill="#dc2626"/><text x="200" y="88" text-anchor="middle" font-size="18" font-weight="900" fill="#facc15" font-family="Arial,sans-serif">NY</text>`],
  ["snapback_balik", "Snapback Dibalik (Kebalik)", "uncommon", () => `<path d="M150 98 Q148 56 200 54 Q252 56 250 98Z" fill="#2563eb"/><path d="M178 98 Q200 88 222 98" fill="none" stroke="#1e3a8a" stroke-width="3"/><path d="M170 60 Q200 40 230 60 L226 48 Q200 30 174 48Z" fill="#1e3a8a"/><circle cx="200" cy="56" r="3" fill="#1e3a8a"/>`],
  ["beanie", "Kupluk Beanie Merah", "common", () => `<path d="M148 104 Q146 52 200 50 Q254 52 252 104Z" fill="#dc2626"/><rect x="146" y="92" width="108" height="16" rx="6" fill="#b91c1c"/><path d="M160 94 V106 M172 94 V106 M184 94 V106 M196 94 V106 M208 94 V106 M220 94 V106 M232 94 V106 M244 94 V106" stroke="#7f1d1d" stroke-width="1.6"/><circle cx="200" cy="48" r="9" fill="#f8fafc"/>`],
  ["bucket", "Bucket Hat Hip Hop", "uncommon", () => `<path d="M156 94 Q154 56 200 54 Q246 56 244 94Z" fill="#f5e6c8" stroke="#a8854a" stroke-width="2"/><path d="M140 104 Q150 88 160 92 L240 92 Q250 88 260 104 Q200 116 140 104Z" fill="#e7d9b8" stroke="#a8854a" stroke-width="2"/><path d="M158 84 H242" stroke="#a8854a" stroke-width="1.4" stroke-dasharray="3 2"/>`],
  ["baret_tentara", "Baret Tentara Hijau", "rare", () => `<path d="M146 98 Q138 64 186 56 Q246 50 258 84 Q256 98 240 98Z" fill="#4b5320" stroke="#262a10" stroke-width="2"/><rect x="146" y="94" width="104" height="8" rx="4" fill="#262a10"/><circle cx="176" cy="80" r="8" fill="#facc15" stroke="#a16207" stroke-width="1.6"/>` + star5(176, 80, 5, "#a16207")],
  ["helm_tentara", "Helm Tentara Loreng", "epic", () => `<path d="M140 116 Q136 50 200 46 Q264 50 260 116 Q200 104 140 116Z" fill="#556b2f" stroke="#2b3815" stroke-width="2.4"/>` + [[170, 70, "#3f4f22"], [214, 64, "#8fa05a"], [236, 90, "#3b2f1e"], [160, 98, "#8fa05a"], [196, 92, "#3b2f1e"]].map(([x, y, f]) => `<ellipse cx="${x}" cy="${y}" rx="12" ry="7" fill="${f}"/>`).join("") + `<path d="M144 106 Q200 96 256 106" stroke="#2b3815" stroke-width="3" fill="none"/><rect x="186" y="60" width="28" height="14" rx="2" fill="#1f2937"/><circle cx="200" cy="67" r="4" fill="#22c55e"/>`],
  ["aviator", "Kacamata Aviator Emas", "rare", () => `<path d="M160 124 H194 Q196 146 178 146 Q160 146 160 124Z M206 124 H240 Q240 146 222 146 Q204 146 206 124Z" fill="#78350f" fill-opacity=".75" stroke="#facc15" stroke-width="2"/><path d="M194 126 Q200 122 206 126 M160 124 L150 122 M240 124 L250 122" stroke="#facc15" stroke-width="2" fill="none"/><path d="M166 130 l8 -4" stroke="#fff" stroke-width="2" opacity=".6"/>`],
  ["rantai_emas", "Kalung Rantai Emas Tebal", "uncommon", () => `<path d="M172 196 Q200 236 228 196" fill="none" stroke="#facc15" stroke-width="5" stroke-dasharray="5 2"/><path d="M178 198 Q200 228 222 198" fill="none" stroke="#a16207" stroke-width="1"/><circle cx="200" cy="226" r="9" fill="#facc15" stroke="#a16207" stroke-width="2"/><text x="200" y="230" text-anchor="middle" font-size="11" font-weight="900" fill="#a16207">$</text>`],
  ["bandana_kepala", "Bandana Kepala Merah", "common", () => `<path d="M148 100 Q146 62 200 58 Q254 62 252 100 Q200 86 148 100Z" fill="#dc2626"/><g fill="#fff">${[[170, 76], [196, 70], [224, 76], [184, 88], [214, 88]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join("")}</g><path d="M250 94 l16 8 -6 -12 Z" fill="#b91c1c"/>`],
  ["headband_sport", "Headband Sport Putih", "common", () => `<path d="M148 98 Q200 84 252 98 L252 110 Q200 96 148 110Z" fill="#f8fafc" stroke="#d1d5db" stroke-width="1.4"/><path d="M148 102 Q200 88 252 102" stroke="#dc2626" stroke-width="2" fill="none"/>`],
];

/* ======================= TIPE BADAN (OTOT) — hanya terlihat saat lepas baju ======================= */
const OTOT = [
  ["atletis", "Badan Atletis", "rare", 1, 8000, 5],
  ["kekar", "Badan Kekar Sixpack", "epic", 2, 20000, 15],
  ["gym", "Badan Berotot Gym", "legendary", 3, 36000, 30],
  ["binaraga", "Badan Binaraga Raksasa 💪", "mythic", 4, 50000, 45],
];
const SHD = `stroke="#8b4a2b" stroke-opacity=".38" fill="none" stroke-linecap="round"`;
/* torso telanjang dada; m = level otot 0..4 */
export function badanTorso(m = 0, celana = false) {
  const sw = 66 + m * 5, wa = 52 - m, X = (v) => r1(200 + v), Y = (v) => r1(200 - v);
  let s = `<path d="${TORSO}" fill="${SK}" fill-opacity="0"/>`;   // dibaca weapon-anim → lengan warna kulit
  s += `<path d="${SLV_L}" fill="${SK}"/><path d="${SLV_R}" fill="${SK}"/>${HANDS}`;   // lengan statis (bila memegang item non-animasi)
  s += `<path d="M${Y(sw)} 206 Q200 188 ${X(sw)} 206 C${X(sw + 4)} 252 ${X(wa + 6)} 292 ${X(wa)} 342 L${Y(wa)} 342 C${Y(wa + 6)} 292 ${Y(sw + 4)} 252 ${Y(sw)} 206Z" fill="${SK}" stroke="#c48b62" stroke-width="1.6"/>`;
  if (m >= 2) s += `<path d="M186 196 Q170 204 ${Y(sw - 6)} 210 M214 196 Q230 204 ${X(sw - 6)} 210" ${SHD} stroke-width="2"/>`;   // trapezius
  s += `<path d="M176 204 Q188 212 198 206 M224 204 Q212 212 202 206" ${SHD} stroke-width="1.6"/>`;   // tulang selangka
  if (m === 0) s += `<path d="M168 246 Q184 254 196 248 M232 246 Q216 254 204 248" ${SHD} stroke-width="1.6"/>`;
  else {
    const pw = 26 + m * 4, ph = 236 + m * 4;
    s += `<path d="M200 220 C188 216 ${200 - pw} 218 ${200 - pw - 4} 230 C${200 - pw} ${ph + 10} 186 ${ph + 14} 200 ${ph + 6}Z M200 220 C212 216 ${200 + pw} 218 ${200 + pw + 4} 230 C${200 + pw} ${ph + 10} 214 ${ph + 14} 200 ${ph + 6}Z" fill="#8b4a2b" fill-opacity="${.06 + m * .025}" ${SHD} stroke-width="2"/>`;
    const rows = Math.min(4, m + 1), y0 = ph + 16, rh = (334 - y0) / (rows + .3);
    for (let i = 0; i < rows; i++) { const y = r1(y0 + i * rh), hh = r1(rh - 4), w = 15 - i; s += `<rect x="${200 - w - 2}" y="${y}" width="${w}" height="${hh}" rx="5" fill="#8b4a2b" fill-opacity="${.05 + m * .02}" ${SHD} stroke-width="1.5"/><rect x="202" y="${y}" width="${w}" height="${hh}" rx="5" fill="#8b4a2b" fill-opacity="${.05 + m * .02}" ${SHD} stroke-width="1.5"/>`; }
    if (m >= 2) s += `<path d="M${Y(wa + 8)} 292 Q${Y(wa - 6)} 320 182 338 M${X(wa + 8)} 292 Q${X(wa - 6)} 320 218 338" ${SHD} stroke-width="2"/>`;   // garis V
    if (m >= 3) s += `<path d="M${Y(sw - 4)} 254 l10 4 M${Y(sw - 2)} 266 l10 4 M${Y(sw - 4)} 278 l10 4 M${X(sw - 4)} 254 l-10 4 M${X(sw - 2)} 266 l-10 4 M${X(sw - 4)} 278 l-10 4" ${SHD} stroke-width="1.6"/>`;
  }
  if (m < 3) s += `<ellipse cx="200" cy="326" rx="2.4" ry="3.4" fill="#8b4a2b" fill-opacity=".45"/>`;
  s += `<path d="M${Y(sw - 10)} 214 Q200 200 ${X(sw - 10)} 214" stroke="#fff" stroke-opacity=".18" stroke-width="6" fill="none"/>`;   // kilau bahu
  if (!celana) s += `<rect x="160" y="334" width="80" height="12" rx="3" fill="#f7f8fc" stroke="#c7cde0" stroke-width="2"/>`;   // karet celana putih bawaan
  return s;
}
/* lengan (pose istirahat) — sama dengan restArms di weapon-anim: bahu (146,218)/(254,218) → tangan (140,322)/(260,322) */
const ARM = { L: [[146, 218], [127, 284], [140, 322]], R: [[254, 218], [273, 284], [260, 322]] };
export function armPt(side, t) { const [a, b, c] = ARM[side], u = 1 - t; const x = u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], y = u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]; const dx = 2 * u * (b[0] - a[0]) + 2 * t * (c[0] - b[0]), dy = 2 * u * (b[1] - a[1]) + 2 * t * (c[1] - b[1]); return [r1(x), r1(y), r1(Math.atan2(dy, dx) * 180 / Math.PI - 90)]; }
const onArm = (side, t, inner, s = 1) => { const [x, y, a] = armPt(side, t); return `<g transform="translate(${x} ${y}) rotate(${a}) scale(${side === "R" ? -s : s} ${s})">${inner}</g>`; };
export function badanLengan(m = 0, skin = SK) {
  if (m <= 0) return "";
  const W = 18 + m * 3, st = "#c48b62";
  let out = "", isi = "", garis = "";
  for (const k of ["L", "R"]) {
    const [a, b, c] = ARM[k], d = `M${a[0]} ${a[1]} Q${b[0]} ${b[1]} ${c[0]} ${c[1]}`, o = k === "L" ? -1 : 1;
    const [bx, by, ba] = armPt(k, .38), [sx, sy] = armPt(k, .05), [ex, ey] = armPt(k, .64);
    const bulge = { cx: r1(bx + o * (2 + m * 1.2)), cy: by, rx: r1(W / 2 + m * .6), ry: 13 + m * 2 }, delt = { cx: r1(sx + o * 3), cy: r1(sy + 6), rx: r1(W / 2 + 2 + m * .5), ry: 12 + m * 1.5 };
    const el = (e, f, g = 0) => `<ellipse cx="${e.cx}" cy="${e.cy}" rx="${r1(e.rx + g)}" ry="${r1(e.ry + g)}" fill="${f}" transform="rotate(${ba} ${e.cx} ${e.cy})"/>`;
    out += `<path d="${d}" stroke="${st}" stroke-width="${W + 3}" fill="none" stroke-linecap="round"/>` + el(bulge, st, 1.5) + el(delt, st, 1.5);
    isi += `<path d="${d}" stroke="${skin}" stroke-width="${W}" fill="none" stroke-linecap="round"/>` + el(bulge, skin) + el(delt, skin);
    garis += `<path d="M${r1(delt.cx - o * 4)} ${r1(delt.cy + delt.ry - 3)} q${o * 8} 4 ${o * 14} -2" ${SHD} stroke-width="1.5"/>`;   // batas bahu-lengan
    garis += `<path d="M${r1(bulge.cx - o * (bulge.rx - 3))} ${r1(by - 6)} q${-o * 3} 8 0 14" ${SHD} stroke-width="1.3"/>`;
    garis += `<path d="M${r1(ex - 6)} ${ey} q6 3 12 0" ${SHD} stroke-width="1.4"/>`;   // siku
    if (m >= 4) garis += onArm(k, .78, `<path d="M-3 -10 q4 6 0 10 q-3 5 2 10 M3 -6 q2 5 -1 9" stroke="#7aa2c8" stroke-opacity=".6" stroke-width="1.3" fill="none"/>`);   // urat
    garis += `<circle cx="${c[0]}" cy="326" r="${11 + Math.floor(m / 2)}" fill="${skin}" stroke="${st}" stroke-width="1.2"/>`;
  }
  return out + isi + garis;
}

/* ======================= TATO (berwarna, tanpa hitam) — hanya terlihat saat lepas baju ======================= */
const leaf = (x, y, a, c) => `<ellipse cx="${x}" cy="${y}" rx="2.6" ry="5" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`;
const rose = (x, y, r = 6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e11d48" stroke="#9f1239" stroke-width="1.2"/><path d="M${x - r * .5} ${y} q${r * .5} ${-r * .6} ${r} 0 q${-r * .5} ${r * .5} ${-r} 0" stroke="#fecdd3" stroke-width="1.2" fill="none"/>` + leaf(x - r, y + r, -50, "#16a34a") + leaf(x + r, y + r, 50, "#16a34a");
const DRAGON_BODY = (c, d, s = 1) => `<path d="M0 0 C-20 -30 30 -40 22 -70 C14 -96 -30 -88 -24 -120" stroke="${d}" stroke-width="${15 * s}" fill="none" stroke-linecap="round"/><path d="M0 0 C-20 -30 30 -40 22 -70 C14 -96 -30 -88 -24 -120" stroke="${c}" stroke-width="${11 * s}" fill="none" stroke-linecap="round"/><path d="M0 0 C-20 -30 30 -40 22 -70 C14 -96 -30 -88 -24 -120" stroke="#fef08a" stroke-width="${2 * s}" stroke-dasharray="3 5" fill="none"/>`;
const dragonHead = (x, y, c, d, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><path d="M-10 -4 Q4 -16 20 -8 L28 -10 L22 -2 L30 2 L18 4 Q6 12 -10 6Z" fill="${c}" stroke="${d}" stroke-width="1.6"/><circle cx="10" cy="-6" r="2.2" fill="#fde047"/><path d="M-6 -6 l-10 -10 M-2 -8 l-6 -14" stroke="${d}" stroke-width="2"/><path d="M26 2 q10 4 14 -4" stroke="#f97316" stroke-width="2" fill="none"/></g>`;
const TATO = [
  ["bintang_tangan", "Tato Bintang Kecil di Tangan", "common", { arm: () => onArm("L", .92, star5(0, 0, 5, "#38bdf8", "#0369a1")) + onArm("R", .92, star5(0, 0, 5, "#38bdf8", "#0369a1")) }],
  ["mawar_tangan", "Tato Mawar Kecil di Tangan", "common", { arm: () => onArm("R", .9, rose(0, 0, 5)) }],
  ["petir_tangan", "Tato Petir di Pergelangan", "common", { arm: () => onArm("L", .86, `<path d="M-2 -9 L4 -2 L-1 0 L3 9 L-5 0 L0 -2Z" fill="#facc15" stroke="#a16207" stroke-width="1"/>`) }],
  ["kanji_lengan", "Tato Kanji 力 (Kekuatan) di Lengan", "uncommon", { arm: () => onArm("L", .42, `<text x="0" y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#dc2626" stroke="#7f1d1d" stroke-width=".8" font-family="serif">力</text>`) }],
  ["tribal_biru", "Tato Tribal Biru di Lengan", "uncommon", { arm: () => onArm("R", .34, `<path d="M-8 -16 Q0 -6 -6 4 Q2 0 8 8 Q0 10 -8 18 Q-2 8 -10 2 Q-2 -2 -8 -16Z M4 -18 Q10 -10 6 -4 Q2 -10 4 -18Z" fill="#0891b2" stroke="#155e75" stroke-width="1"/>`) }],
  ["kalajengking", "Tato Kalajengking Ungu", "uncommon", { arm: () => onArm("L", .7, `<ellipse cx="0" cy="2" rx="4" ry="6" fill="#8b5cf6"/><path d="M0 -4 q8 -6 4 -14 q-2 -4 -6 -2" stroke="#8b5cf6" stroke-width="2.6" fill="none"/><path d="M-4 0 l-6 -4 M-4 3 l-6 0 M-4 6 l-6 4 M4 0 l6 -4 M4 3 l6 0 M4 6 l6 4" stroke="#6d28d9" stroke-width="1.4"/><path d="M-2 8 l-4 6 M2 8 l4 6" stroke="#6d28d9" stroke-width="2"/>`) }],
  ["sakura_bahu", "Tato Ranting Sakura di Bahu", "rare", { chest: () => `<path d="M150 212 Q172 230 188 226 M164 222 Q168 236 178 240" stroke="#9a3412" stroke-width="2.4" fill="none"/>` + [[156, 214], [176, 228], [188, 224], [178, 242], [164, 230]].map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-3.6" rx="2.4" ry="3.6" fill="#f9a8d4" stroke="#db2777" stroke-width=".6" transform="rotate(${a})"/>`).join("")}<circle r="1.4" fill="#facc15"/></g>`).join(""), arm: () => onArm("L", .2, `<g>${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-4" rx="2.6" ry="4" fill="#f9a8d4" stroke="#db2777" stroke-width=".6" transform="rotate(${a})"/>`).join("")}<circle r="1.6" fill="#facc15"/></g>`) }],
  ["koi", "Tato Ikan Koi di Lengan", "rare", { arm: () => onArm("R", .5, `<path d="M0 -20 Q10 -10 6 4 Q4 12 0 16 Q-4 12 -6 4 Q-10 -10 0 -20Z" fill="#fb923c" stroke="#c2410c" stroke-width="1.2"/><circle cx="-2" cy="-10" r="3" fill="#f8fafc"/><circle cx="3" cy="0" r="2.6" fill="#f8fafc"/><path d="M0 16 l-6 8 l6 -3 l6 3Z" fill="#fb923c" stroke="#c2410c" stroke-width="1"/><circle cx="-2" cy="-16" r="1" fill="#1e3a8a"/>`, 1.1) + onArm("R", .78, `<path d="M-9 0 q4 -6 9 0 t9 0 M-9 6 q4 -6 9 0 t9 0" stroke="#38bdf8" stroke-width="2" fill="none"/>`) }],
  ["sayap_dada", "Tato Sayap di Dada", "rare", { chest: () => [-1, 1].map(o => `<g transform="translate(200 236) scale(${o} 1)">${[0, 1, 2, 3].map(i => `<path d="M8 ${i * 5} Q${30 + i * 4} ${-10 + i * 6} ${50 - i * 6} ${-4 + i * 10} Q${30} ${4 + i * 6} 8 ${6 + i * 5}Z" fill="#7dd3fc" fill-opacity=".85" stroke="#0369a1" stroke-width="1"/>`).join("")}</g>`).join("") + `<circle cx="200" cy="240" r="5" fill="#facc15" stroke="#a16207" stroke-width="1"/>` }],
  ["harimau", "Tato Harimau Oranye di Dada", "epic", { chest: () => `<g transform="translate(200 262)"><path d="M-30 -20 L-24 -38 L-12 -26 Q0 -30 12 -26 L24 -38 L30 -20 Q36 0 22 18 Q0 32 -22 18 Q-36 0 -30 -20Z" fill="#fb923c" stroke="#c2410c" stroke-width="2"/><path d="M-26 -10 l10 4 M-28 0 l12 2 M26 -10 l-10 4 M28 0 l-12 2 M-4 -24 l4 8 l4 -8" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="-11" cy="-8" rx="5" ry="3.4" fill="#fef08a"/><ellipse cx="11" cy="-8" rx="5" ry="3.4" fill="#fef08a"/><circle cx="-11" cy="-8" r="1.8" fill="#15803d"/><circle cx="11" cy="-8" r="1.8" fill="#15803d"/><path d="M-12 8 Q0 18 12 8 Q0 12 -12 8Z" fill="#fef3c7" stroke="#c2410c" stroke-width="1"/><path d="M-4 4 L4 4 L0 9Z" fill="#e11d48"/></g>` }],
  ["phoenix", "Tato Phoenix Api di Dada", "epic", { chest: () => `<g transform="translate(200 258)"><path d="M0 -24 Q-40 -44 -62 -20 Q-38 -24 -26 -8 Q-50 -6 -58 14 Q-30 2 -12 8Z M0 -24 Q40 -44 62 -20 Q38 -24 26 -8 Q50 -6 58 14 Q30 2 12 8Z" fill="#f97316" stroke="#c2410c" stroke-width="1.6"/><path d="M0 -24 Q-30 -34 -46 -20 M0 -24 Q30 -34 46 -20" stroke="#fde047" stroke-width="2.4" fill="none"/><path d="M-8 -26 Q0 -40 8 -26 Q10 0 0 34 Q-10 0 -8 -26Z" fill="#facc15" stroke="#c2410c" stroke-width="1.4"/><path d="M0 34 Q-14 52 -6 66 M0 34 Q0 54 4 68 M0 34 Q14 52 10 64" stroke="#ef4444" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="0" cy="-30" r="2" fill="#dc2626"/></g>` }],
  ["naga_hijau", "Tato Naga Hijau Melingkar", "legendary", { chest: () => `<g transform="translate(214 330) scale(.95)">${DRAGON_BODY("#22c55e", "#15803d")}</g>` + dragonHead(190, 216, "#22c55e", "#15803d", -1) + `<g fill="#fde047">${[[206, 300], [232, 268], [214, 236]].map(([x, y]) => `<path d="M${x} ${y} l3 -6 3 6Z"/>`).join("")}</g>`, arm: () => onArm("L", .3, `<path d="M0 -24 Q10 -10 0 0 Q-10 10 0 24" stroke="#15803d" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M0 -24 Q10 -10 0 0 Q-10 10 0 24" stroke="#22c55e" stroke-width="6" fill="none" stroke-linecap="round"/>`) }],
  ["naga_emas", "Tato Naga Emas-Merah Penuh", "mythic", { chest: () => `<g transform="translate(222 334)">${DRAGON_BODY("#facc15", "#b91c1c", 1.05)}</g><g transform="translate(178 334) scale(-1 1)">${DRAGON_BODY("#ef4444", "#7f1d1d", .9)}</g>` + dragonHead(196, 212, "#facc15", "#b91c1c", -1) + dragonHead(204, 222, "#ef4444", "#7f1d1d", 1) + `<circle cx="200" cy="262" r="9" fill="#fde047" stroke="#ea580c" stroke-width="2"><animate attributeName="r" values="8;10;8" dur="2s" repeatCount="indefinite"/></circle>`, arm: () => ["L", "R"].map(k => onArm(k, .32, `<path d="M0 -26 Q12 -12 0 0 Q-12 12 0 26" stroke="#b91c1c" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M0 -26 Q12 -12 0 0 Q-12 12 0 26" stroke="#facc15" stroke-width="6" fill="none" stroke-linecap="round"/>`) + onArm(k, .74, `<path d="M-6 -8 L0 8 L6 -8" stroke="#f97316" stroke-width="3" fill="none"/>`)).join("") }],
];
export const COWOK = { HAIR, PONI, FR };
const mkM = (o) => { Object.values(o).forEach(x => { x.g = "m"; }); return o; };
export function extendCowok(C) {
  Object.assign(C.OUTFITS, build(OUT, "oc_"));
  C.OUTFITS.shirtless = { nama: "Lepas Baju (Bertelanjang Dada)", harga: 0, g: "m", svg: null, free: 1 };
  Object.assign(C.CELANA, build(PANTS, "clc_"));
  Object.assign(C.SHOES, build(SHOES, "shc_"));
  Object.assign(C.ACCESSORIES, build(ACC, "acc_"));
  C.OTOT = { none: { nama: "Badan Biasa (default)", harga: 0, equipped_default: true, svg: null } };
  for (const [id, nama, rarity, m, harga, lv] of OTOT) C.OTOT["ot_" + id] = { nama, rarity, harga, unlock_lv: lv, m, g: "m", _rp: 1, svg: () => badanTorso(m) };
  C.TATO = { none: { nama: "Tanpa tato (default)", harga: 0, equipped_default: true, svg: null } };
  Object.assign(C.TATO, mkM(build(TATO.map(([id, n, r, o]) => [id, n, r, () => (o.chest ? o.chest() : ""), { chest: o.chest, arm: o.arm }]), "tt_")));
  const TLV = { common: 1, uncommon: 5, rare: 10, epic: 20, legendary: 30, mythic: 40 };   // tato lebih mudah dijangkau
  Object.values(C.TATO).forEach(x => { if (x.rarity) x.unlock_lv = TLV[x.rarity]; });
  const hair = build(HAIR, "mh_"); Object.values(hair).forEach(x => { x.tex = 1; });
  Object.assign(C.HAIR_STYLES, hair);
  const poni = build(PONI, "pm_"); Object.values(poni).forEach(x => { x.g = "m"; x.tex = 1; });
  Object.assign(C.PONI, poni);
}
