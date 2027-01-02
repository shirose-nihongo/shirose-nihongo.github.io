/* KERJA · BARANG — benda 3D yang dipegang, diantar, dan ditaruh waktu kerja. Makanan & minuman memakai model maid café (main-maid.js). */
import { THREE, bola, cat, donat, kanvas, kotak, kumpul, tabung } from "./main-mesin.js?v=20270102c";
import { gelas, HIDANG } from "./main-maid.js?v=20270102kj";

const buku = (w) => () => kumpul(kotak(.34, .46, .11, cat(w, .5), 0, .23, 0, 0, 0, 0, .01), kotak(.32, .44, .112, cat("#fdfaf0", .9), .025, .23, -.001, 0, 0, 0, .005), kotak(.22, .1, .008, PUTIH(), -.01, .33, .06, 0, 0, 0, .001));
const baju = (w) => () => kumpul(kotak(.6, .09, .5, cat(w, .9), 0, .05, 0), kotak(.14, .03, .12, cat("#ffffff", .8), -.07, .11, -.17, 0, .6), kotak(.14, .03, .12, cat("#ffffff", .8), .07, .11, -.17, 0, -.6), ...[-.04, .08, .2].map(z => bola(.022, cat("#ffffff", .4), 0, .11, z)));
const PUTIH = () => cat("#fbfaf6", .32, { clearcoat: .6 }), LOGAM = () => cat("#cfd6df", .25, { metalness: .9 }), HITAM = () => cat("#2b2f3a", .5), KERTAS = () => cat("#fff4dc", .8);
const hidang = (i) => () => { const h = HIDANG[i](); h.g.userData.saus = h.saus; return h.g; };
const cangkir = (isi) => () => kumpul(tabung(.34, .3, .04, PUTIH(), 0, .02, 0), tabung(.2, .15, .3, PUTIH(), 0, .19, 0), tabung(.18, .18, .02, cat(isi, .3), 0, .34, 0), donat(.09, .025, PUTIH(), .24, .2, 0, 0));
const botol = (w) => () => kumpul(tabung(.14, .14, .46, cat(w, .25, { transparent: true, opacity: .85 }), 0, .23, 0), tabung(.05, .09, .14, cat(w, .25), 0, .52, 0), tabung(.06, .06, .06, PUTIH(), 0, .62, 0));
const kertas = (w, h, warna, garis) => () => { const g = kumpul(kotak(w, .03, h, cat(warna, .8), 0, .02, 0, 0, 0, 0, .01)); for (let i = 0; i < 3; i++) g.add(kotak(w * .7, .008, .03, cat(garis, .8), 0, .04, -h * .25 + i * h * .22, 0, 0, 0, .002)); return g; };
const mangkuk = (isi) => () => kumpul(tabung(.34, .2, .22, PUTIH(), 0, .11, 0), bola(.3, cat(isi, .7), 0, .2, 0, [1, .35, 1]));

const BARANG = {
  "🍳": hidang(0), "🍨": hidang(1), "🍛": hidang(2), "🍓": hidang(3), "🍈": hidang(4), "🍰": hidang(5), "🥤": () => gelas("#52d669", "#fffaf0", 1).g,
  "☕": cangkir("#5a3418"), "🍵": cangkir("#8fb548"), "🥛": cangkir("#c99a6a"), "🍫": cangkir("#7a4426"),
  "🍹": () => gelas("#7fe0a0", "#fffaf0", 1).g,
  "🥞": () => kumpul(tabung(.46, .46, .03, PUTIH(), 0, .02, 0), ...[0, 1, 2].map(i => tabung(.32, .32, .08, cat("#e0a255", .6), 0, .08 + i * .085, 0)), kotak(.14, .06, .14, cat("#ffe287", .4), 0, .33, 0, 0, .6)),
  "🍮": () => kumpul(tabung(.4, .4, .03, PUTIH(), 0, .02, 0), tabung(.17, .25, .24, cat("#ffd75e", .4, { clearcoat: .5 }), 0, .15, 0), tabung(.175, .175, .05, cat("#8a4a1c", .25, { clearcoat: 1 }), 0, .29, 0)),
  "🫘": () => kumpul(tabung(.2, .24, .42, cat("#a5784a", .9), 0, .21, 0), ...[0, 1, 2, 3, 4].map(i => bola(.065, cat("#4a2a18", .6), Math.cos(i * 1.3) * .1, .44, Math.sin(i * 1.3) * .1, [1, .7, 1.3]))),
  "⚙️": () => kumpul(tabung(.17, .15, .12, LOGAM(), 0, .07, 0), tabung(.04, .05, .4, HITAM(), .34, .08, 0, 0, 0, Math.PI / 2), tabung(.14, .14, .03, cat("#4a2a18", .9), 0, .14, 0)),
  "🍶": () => kumpul(tabung(.16, .2, .36, LOGAM(), 0, .18, 0), donat(.11, .025, LOGAM(), -.21, .2, 0, 0), tabung(.02, .06, .1, LOGAM(), .19, .34, 0, 0, 0, -1)),
  "🧻": () => kumpul(kotak(.42, .05, .3, cat("#8fc4e8", .95), 0, .03, 0, 0, .2), kotak(.3, .04, .22, cat("#b9dcf4", .95), .04, .08, .02, 0, -.15)),
  "🍙": () => kumpul(tabung(.22, .22, .16, cat("#fdfaf0", .8), 0, .22, 0, Math.PI / 2, 0, 0, 3), kotak(.2, .14, .18, cat("#1f3b2c", .7), 0, .11, 0)),
  "🍱": () => kumpul(kotak(.72, .12, .48, cat("#2b2f3a", .5), 0, .07, 0), kotak(.3, .06, .4, cat("#fdfaf0", .8), -.17, .15, 0), bola(.09, cat("#c9772e", .6), .12, .16, -.08), bola(.09, cat("#c9772e", .6), .22, .16, .08), bola(.07, cat("#63a644", .6), .1, .15, .12), bola(.04, cat("#d33a2c", .4), -.17, .2, 0)),
  "💧": botol("#bfe4ff"), "🍺": () => kumpul(tabung(.13, .13, .38, cat("#d9a43a", .3, { metalness: .6 }), 0, .19, 0), tabung(.11, .12, .04, LOGAM(), 0, .4, 0)),
  "📦": () => kumpul(kotak(.6, .42, .46, cat("#c49a63", .85), 0, .21, 0), kotak(.12, .425, .465, cat("#e8d3a8", .6), 0, .212, 0, 0, 0, 0, .005)),
  "📄": kertas(.42, .56, "#ffffff", "#d33a2c"), "🔍": () => kumpul(donat(.15, .03, HITAM(), 0, .24, 0, 0), tabung(.03, .03, .2, HITAM(), .15, .09, 0, 0, 0, -.8)),
  "🧹": () => kumpul(tabung(.03, .03, 1.3, cat("#b98656", .6), 0, .75, 0), kotak(.46, .1, .18, cat("#3f7fd0", .9), 0, .06, 0)),
  "🍜": () => kumpul(tabung(.38, .2, .26, cat("#d33a2c", .35, { clearcoat: .8 }), 0, .13, 0), tabung(.34, .34, .03, cat("#e9b76a", .4), 0, .27, 0), donat(.375, .025, PUTIH(), 0, .265, 0), bola(.09, cat("#c9772e", .6), -.12, .29, .05, [1, .35, 1]), bola(.08, cat("#fdfaf0", .5), .12, .29, -.06, [1, .4, 1]), bola(.045, cat("#ffb52e", .4), .12, .32, -.06), kotak(.16, .2, .02, cat("#1f3b2c", .7), .05, .36, -.24, -.25)),
  "🥟": () => kumpul(tabung(.4, .4, .03, PUTIH(), 0, .02, 0), ...[-1, 0, 1].map(i => bola(.14, cat("#f0d39a", .6), i * .19, .1, 0, [.65, .6, 1.25]))),
  "🎫": kertas(.3, .42, "#fff3c4", "#3a3f55"),
  "📰": () => kumpul(kotak(.56, .09, .4, PUTIH(), 0, .05, 0, 0, 0, 0, .01), kotak(.5, .005, .08, cat("#2b2e3a", .7), 0, .098, -.1, 0, 0, 0, .001), ...[.02, .09].map(z => kotak(.46, .005, .025, cat("#8a8f9c", .7), 0, .098, z, 0, 0, 0, .001))),
  "📕": buku("#d33a2c"), "📗": buku("#3f9a55"), "📘": buku("#3670c4"), "📙": buku("#e8892c"),
  "🎁": () => kumpul(kotak(.5, .34, .38, cat("#e0557a", .6), 0, .17, 0), kotak(.08, .345, .385, cat("#ffd23f", .5), 0, .172, 0, 0, 0, 0, .005), kotak(.505, .345, .08, cat("#ffd23f", .5), 0, .172, 0, 0, 0, 0, .005), donat(.08, .025, cat("#ffd23f", .5), -.08, .39, 0, 0), donat(.08, .025, cat("#ffd23f", .5), .08, .39, 0, 0)),
  "👔": baju("#3670c4"), "👕": baju("#f4f6fa"), "👚": baju("#d33a2c"), "🧣": () => kumpul(kotak(.62, .08, .24, cat("#c8405a", .95), 0, .05, 0), kotak(.62, .08, .24, cat("#e0667e", .95), .03, .13, 0)),
  "🛍️": () => kumpul(kotak(.46, .52, .28, cat("#c9a06a", .85), 0, .26, 0), donat(.1, .018, cat("#6d4a2e", .7), 0, .55, 0, 0)),
  "🫖": () => kumpul(bola(.25, PUTIH(), 0, .25, 0, [1, .9, 1]), tabung(.03, .05, .26, PUTIH(), .28, .32, 0, 0, 0, -.9), donat(.12, .03, PUTIH(), -.27, .27, 0, 0), bola(.05, cat("#d33a2c", .4), 0, .5, 0)),
  "🥄": () => kumpul(tabung(.02, .025, .42, LOGAM(), 0, .03, 0, Math.PI / 2), bola(.07, LOGAM(), 0, .03, .24, [1, .35, 1.3]), kotak(.14, .1, .14, PUTIH(), .2, .06, 0)),
  "🧊": () => { const m = cat("#d6f0ff", .1, { transparent: true, opacity: .8 }); return kumpul(kotak(.18, .18, .18, m, -.1, .1, 0, 0, .4), kotak(.18, .18, .18, m, .12, .1, .05, 0, -.3), kotak(.16, .16, .16, m, 0, .28, 0, .2, .7)); },
  "🟢": botol("#3fbf57"), "🫧": botol("#bfe4ff"), "🥫": () => kumpul(tabung(.11, .11, .4, cat("#d33a2c", .3, { clearcoat: 1 }), 0, .2, 0), tabung(.02, .07, .16, PUTIH(), 0, .48, 0)),
  "🥚": () => kumpul(bola(.13, cat("#f3d9b4", .5), 0, .17, 0, [1, 1.3, 1])), "🥣": mangkuk("#ffd23f"), "🍚": mangkuk("#fdfaf0"),
  "📝": kertas(.4, .52, "#fff4dc", "#5b6b9c"), "🧾": kertas(.3, .6, "#ffffff", "#8a8a98"), "💴": kertas(.64, .32, "#dcefd8", "#3d7d57"),
  "📖": () => kumpul(kotak(.52, .08, .68, cat("#d6336c", .6), 0, .05, 0), kotak(.47, .06, .63, KERTAS(), .02, .06, 0, 0, 0, 0, .01), kotak(.52, .02, .68, cat("#d6336c", .6), 0, .11, 0, 0, 0, 0, .008)),
  "🪙": () => kumpul(...[0, 1, 2].map(i => tabung(.11, .11, .035, cat("#e0b341", .3, { metalness: .8 }), i * .09 - .09, .02 + i * .037, 0))),
  "📸": () => kumpul(kotak(.46, .34, .22, cat("#ff9dbb", .5), 0, .2, 0), tabung(.11, .11, .1, HITAM(), 0, .2, .15, Math.PI / 2), kotak(.12, .08, .1, PUTIH(), .12, .4, 0)),
  "🧽": () => kumpul(kotak(.36, .14, .24, cat("#ffd23f", .9), 0, .09, 0), kotak(.36, .06, .24, cat("#3f9d57", .9), 0, .18, 0)),
};
BARANG["🧼"] = BARANG["🧽"];

/** benda untuk satu gambar ikon; yang belum punya model dipakai gambarnya sebagai papan */
export function barang(ikon) {
  if (BARANG[ikon]) return BARANG[ikon]();
  const k = kanvas(128, 128, (x) => { x.font = "96px system-ui,'Apple Color Emoji','Noto Color Emoji',sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = "#222"; x.fillText(ikon, 64, 70); });
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: k.tex, transparent: true })); s.scale.setScalar(.6); s.position.y = .3; return kumpul(s);
}
