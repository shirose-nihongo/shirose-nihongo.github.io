// Adegan bertema untuk "pulau" tiap bab Buku 1 (viewBox 800×720). Tiap adegan: {sea:[atas,bawah], art:svg, pts:[[x,y],...]}
const tx = (x, y, s, t, o = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" font-weight="800" ${o}>${t}</text>`;
const slab = (x, y, w, h, r, top, side, edge = "#fff") =>
  `<rect x="${x}" y="${y + 40}" width="${w}" height="${h}" rx="${r}" fill="rgba(0,20,60,.4)" filter="url(#b1blur)"/>` +
  `<rect x="${x}" y="${y + 36}" width="${w}" height="${h}" rx="${r}" fill="${side}"/>` +
  `<rect x="${x}" y="${y + 18}" width="${w}" height="${h}" rx="${r}" fill="rgba(0,0,0,.18)"/>` +
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${top}" stroke="${edge}" stroke-width="4"/>`;
const tree = (x, y, k = 1, c = "#3da05a") => `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cy="14" rx="22" ry="6" fill="rgba(0,0,0,.22)"/><rect x="-4" y="-6" width="8" height="20" fill="#7a4a24"/><circle cy="-18" r="22" fill="${c}"/><circle cx="-7" cy="-24" r="9" fill="rgba(255,255,255,.22)"/></g>`;
const person = (x, y, shirt, hair = "#3a2a1a", skirt = false) => `<g transform="translate(${x} ${y})"><ellipse cy="40" rx="16" ry="5" fill="rgba(0,0,0,.25)"/><rect x="-8" y="14" width="6" height="24" rx="3" fill="${skirt ? "#f4c9a8" : "#2f3b6a"}"/><rect x="2" y="14" width="6" height="24" rx="3" fill="${skirt ? "#f4c9a8" : "#2f3b6a"}"/>${skirt ? `<path d="M-14 22L-9 2H9L14 22z" fill="${shirt}"/>` : ""}<rect x="-11" y="-8" width="22" height="26" rx="8" fill="${shirt}"/><circle cy="-18" r="12" fill="#f7d3b0"/><path d="M-12 -20q12-16 24 0q-12-6-24 0z" fill="${hair}"/></g>`;
const car = (x, y, c = "#e04b4b", w = 64, h = 104) => `<g transform="translate(${x} ${y})"><rect x="${-w / 2 - 4}" y="${h / 2 - 6}" width="${w + 8}" height="12" rx="6" fill="rgba(0,0,0,.25)"/><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="18" fill="${c}" stroke="#fff" stroke-width="2"/><rect x="${-w / 2 + 8}" y="${-h / 2 + 22}" width="${w - 16}" height="26" rx="6" fill="#bfe6ff"/><rect x="${-w / 2 + 8}" y="${h / 2 - 30}" width="${w - 16}" height="16" rx="5" fill="#9fcfee"/><rect x="${-w / 2 - 4}" y="${-h / 2 + 12}" width="8" height="18" rx="3" fill="#222"/><rect x="${w / 2 - 4}" y="${-h / 2 + 12}" width="8" height="18" rx="3" fill="#222"/><rect x="${-w / 2 - 4}" y="${h / 2 - 30}" width="8" height="18" rx="3" fill="#222"/><rect x="${w / 2 - 4}" y="${h / 2 - 30}" width="8" height="18" rx="3" fill="#222"/></g>`;
const shirt = (x, y, c, k = 1) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-12 -10L-5 -14Q0 -9 5 -14L12 -10L16 -2L10 1L8 -2V14H-8V-2L-10 1L-16 -2z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1"/>`;
const rows = (cnt, ys, dx = 190) => { const out = []; let i = 0; ys.forEach(y => { const m = Math.min(3, cnt - i); for (let c = 0; c < m; c++) out.push([400 + (c - (m - 1) / 2) * dx, y]); i += m; }); return out; };

const S = {};
// 1 RUMAH
S[1] = { sea: ["#6ec6f0", "#2b86c9"], pts: [[220, 450], [400, 450], [580, 450], [310, 570], [490, 570]], art:
  slab(70, 60, 660, 580, 36, "#7fd06a", "#3d8f3f") +
  `<path d="M70 330H730" stroke="#8a5a2e" stroke-width="3" opacity=".0"/>` +
  `<g><rect x="520" y="95" width="26" height="60" fill="#a8432f"/><rect x="236" y="168" width="328" height="150" fill="#fff4d8" stroke="#c9a46a" stroke-width="3"/><path d="M200 176L400 70L600 176z" fill="#d2523f" stroke="#8c2f22" stroke-width="4" stroke-linejoin="round"/><path d="M215 176L400 84" stroke="rgba(255,255,255,.3)" stroke-width="4"/><rect x="372" y="222" width="56" height="96" rx="6" fill="#8a5a2e" stroke="#4e2f12" stroke-width="3"/><circle cx="418" cy="272" r="4" fill="#ffd23d"/><rect x="264" y="206" width="70" height="60" rx="4" fill="#a9dcff" stroke="#fff" stroke-width="4"/><rect x="466" y="206" width="70" height="60" rx="4" fill="#a9dcff" stroke="#fff" stroke-width="4"/><path d="M299 206v60M264 236h70M501 206v60M466 236h70" stroke="#fff" stroke-width="3"/><circle cx="400" cy="130" r="16" fill="#fff" stroke="#8c2f22" stroke-width="3"/>${tx(400, 136, 17, "家", 'fill="#8c2f22"')}</g>` +
  `<path d="M400 318L360 372H440z" fill="#e8d3a2"/>` +
  Array.from({ length: 17 }, (_, i) => `<rect x="${96 + i * 36}" y="338" width="10" height="34" rx="3" fill="#fff" stroke="#cfc3a4"/>`).join("") + `<rect x="90" y="348" width="540" height="6" fill="#fff"/><rect x="90" y="360" width="540" height="6" fill="#fff"/>` +
  tree(120, 230, 1.15) + tree(680, 235, 1.2) + tree(110, 600, 1) + tree(690, 600, 1) +
  `<g>${[[150,300,"#ff7aa8"],[620,310,"#ffd23d"],[130,420,"#fff"],[690,430,"#ff7aa8"],[200,610,"#ffd23d"],[600,615,"#fff"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x}" cy="${y}" r="2.5" fill="#f08a2e"/>`).join("")}</g>` };

// 2 WAKTU : pulau = jam raksasa
{ const cx = 400, cy = 345, R = 295, tick = Array.from({ length: 60 }, (_, i) => { const a = i * 6 * Math.PI / 180, l = i % 5 ? 10 : 24, r1 = 262, r2 = r1 - l; return `<line x1="${cx + Math.sin(a) * r1}" y1="${cy - Math.cos(a) * r1}" x2="${cx + Math.sin(a) * r2}" y2="${cy - Math.cos(a) * r2}" stroke="#1d2340" stroke-width="${i % 5 ? 2 : 5}" stroke-linecap="round"/>`; }).join("");
  const num = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * 30 * Math.PI / 180; return tx(cx + Math.sin(a) * 212, cy - Math.cos(a) * 212 + 14, 40, i + 1, 'fill="#1d2340" opacity=".85"'); }).join("");
  S[2] = { sea: ["#5a4bc0", "#1d1a5c"], pts: [[400, 215], [300, 440], [500, 440]], art:
    `<ellipse cx="${cx}" cy="${cy + 52}" rx="${R}" ry="${R - 6}" fill="rgba(0,0,30,.45)" filter="url(#b1blur)"/><circle cx="${cx}" cy="${cy + 34}" r="${R}" fill="#8a6a1c"/><circle cx="${cx}" cy="${cy + 18}" r="${R}" fill="#b8902c"/><circle cx="${cx}" cy="${cy}" r="${R}" fill="url(#clkRim)"/><circle cx="${cx}" cy="${cy}" r="272" fill="#fffdf4" stroke="#7a5a14" stroke-width="5"/><circle cx="${cx}" cy="${cy}" r="262" fill="none" stroke="#e7dcc0" stroke-width="2"/>` +
    `<defs><linearGradient id="clkRim" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe9a0"/><stop offset=".5" stop-color="#e0b53e"/><stop offset="1" stop-color="#9a7414"/></linearGradient></defs>` + tick + num +
    `<g opacity=".5"><path d="M${cx} ${cy}L${cx - 105} ${cy - 90}" stroke="#1d2340" stroke-width="16" stroke-linecap="round"/><path d="M${cx} ${cy}L${cx + 180} ${cy - 120}" stroke="#1d2340" stroke-width="10" stroke-linecap="round"/><path d="M${cx} ${cy}L${cx - 40} ${cy + 140}" stroke="#d2433a" stroke-width="4" stroke-linecap="round"/></g><circle cx="${cx}" cy="${cy}" r="14" fill="#d2433a" stroke="#fff" stroke-width="3"/>` +
    tx(cx, cy - 80, 28, "時間", 'fill="#7a5a14" opacity=".55"') };
}

// 3 RUMAH tampak atas (denah)
S[3] = { sea: ["#78c9ee", "#2b86c9"], pts: [[195, 225], [430, 215], [195, 485], [640, 255], [430, 485]], art:
  slab(70, 60, 660, 580, 20, "#7fd06a", "#3d8f3f") +
  `<rect x="90" y="80" width="470" height="540" fill="#d9a868" stroke="#f4efe6" stroke-width="12"/>` +
  `<path d="M90 345H350M440 345H560M320 80V345M320 345V620" stroke="#f4efe6" stroke-width="10"/><rect x="330" y="330" width="50" height="30" fill="#d9a868"/>` +
  `<rect x="100" y="90" width="214" height="245" fill="#e8c88e"/><rect x="334" y="90" width="216" height="245" fill="#cfe5f7"/><rect x="100" y="355" width="214" height="255" fill="#f2f2f2"/><rect x="334" y="355" width="216" height="255" fill="#f4d7b0"/>` +
  `<rect x="112" y="102" width="120" height="32" rx="12" fill="#6b78d9"/><rect x="112" y="130" width="34" height="90" rx="12" fill="#6b78d9"/><rect x="170" y="260" width="110" height="60" rx="10" fill="#c46a3a" opacity=".8"/>` +
  `<rect x="350" y="104" width="90" height="120" rx="8" fill="#fff" stroke="#9fb4c8" stroke-width="3"/><rect x="356" y="110" width="78" height="30" rx="6" fill="#ff8fb1"/><rect x="460" y="104" width="70" height="46" rx="6" fill="#444"/>` +
  `<rect x="112" y="368" width="190" height="36" rx="6" fill="#b9c3cc"/><circle cx="150" cy="386" r="11" fill="#e9eef2" stroke="#8da"/><circle cx="196" cy="386" r="11" fill="#e9eef2" stroke="#8da"/><rect x="346" y="370" width="110" height="46" rx="8" fill="#8a5a2e"/><circle cx="370" cy="393" r="14" fill="#fff"/><circle cx="410" cy="393" r="14" fill="#fff"/>` +
  `<rect x="560" y="360" width="170" height="270" fill="#9aa3b2" stroke="#f4efe6" stroke-width="6"/><path d="M570 500h150M570 380h150" stroke="#fff" stroke-width="3" stroke-dasharray="10 8" opacity=".7"/>` + car(646, 520, "#e04b4b") + tree(655, 130, 1.2) + tree(110, 40, .01) +
  tx(645, 392, 18, "GARASI", 'fill="#fff" opacity=".8"') + tx(205, 600, 15, "R.MANDI", 'fill="#667" opacity=".7"') };

// 4 PAKAIAN – toko baju
S[4] = { sea: ["#f3a0a0", "#b53a3a"], pts: [[260, 400], [540, 400]], art:
  slab(70, 60, 660, 580, 24, "url(#b4chk)", "#9a2a2a") +
  `<defs><pattern id="b4chk" width="60" height="60" patternUnits="userSpaceOnUse"><rect width="60" height="60" fill="#fafafa"/><rect width="30" height="30" fill="#ececec"/><rect x="30" y="30" width="30" height="30" fill="#ececec"/></pattern></defs>` +
  `<rect x="70" y="60" width="660" height="110" rx="24" fill="#d8261f"/><rect x="70" y="140" width="660" height="30" fill="#d8261f"/>` + tx(400, 132, 58, "TOKO BAJU", 'fill="#fff" letter-spacing="6"') + tx(400, 160, 14, "服 · FASHION", 'fill="#ffd5d0"') +
  [[130,205],[320,205],[480,205],[640,205]].map(([x,y],i)=>`<rect x="${x-40}" y="${y}" width="80" height="6" rx="3" fill="#777"/>`+[0,1,2].map(j=>shirt(x-26+j*26,y+30,["#2f7bd8","#f2a93b","#e5486a","#3fae6a","#8d5fd6","#fff"][(i*3+j)%6],1.1)).join("")).join("") +
  `<rect x="90" y="260" width="12" height="150" fill="#777"/><rect x="698" y="260" width="12" height="150" fill="#777"/>` + [0,1,2,3].map(j=>shirt(120,285+j*38,["#2f7bd8","#e5486a","#f2a93b","#3fae6a"][j],1.2)+shirt(680,285+j*38,["#8d5fd6","#3fae6a","#2f7bd8","#e5486a"][j],1.2)).join("") +
  `<g>${["#e5342f","#f08f2e","#f5d23d","#3fae6a","#2f7bd8","#8d5fd6","#2a2a3a","#fff"].map((c,i)=>`<circle cx="${190+i*60}" cy="590" r="20" fill="${c}" stroke="#bbb" stroke-width="3"/>`).join("")}</g>` +
  `<g transform="translate(400 300)"><ellipse cy="120" rx="30" ry="8" fill="rgba(0,0,0,.2)"/><rect x="-3" y="40" width="6" height="80" fill="#888"/><path d="M-26 -10Q0 -34 26 -10L18 52H-18z" fill="#e5486a"/><circle cy="-30" r="14" fill="#e6c9a8"/></g>` };

// 5 RESTORAN
S[5] = { sea: ["#ffb36b", "#b0551c"], pts: rows(7, [255, 395, 535]), art:
  slab(70, 60, 660, 580, 28, "#c58a4a", "#6e4220") +
  `<g stroke="rgba(90,50,15,.25)" stroke-width="2">${Array.from({length:11},(_,i)=>`<path d="M70 ${100+i*52}H730"/>`).join("")}</g>` +
  `<rect x="70" y="60" width="660" height="52" rx="24" fill="#7a3b1c"/>` + Array.from({ length: 11 }, (_, i) => `<path d="M${98 + i * 56} 112v62h40v-62z" fill="${i % 2 ? "#fff" : "#d8261f"}" opacity=".95"/>`).join("") + tx(400, 100, 30, "レストラン · RESTORAN", 'fill="#ffe9c4"') +
  [[100,300],[700,300],[100,440],[700,440]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="30" fill="#fff" stroke="#d8261f" stroke-width="5"/><circle cx="${x}" cy="${y}" r="17" fill="none" stroke="#f0b0a8" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${x-12}" cy="${y-6}" r="7" fill="#f6e2b0"/><circle cx="${x+12}" cy="${y+8}" r="7" fill="#f6e2b0"/>`).join("") +
  `<rect x="90" y="590" width="620" height="36" rx="12" fill="#6e4220" stroke="#3e220c" stroke-width="3"/>` + [0,1,2,3,4,5,6].map(i=>`<circle cx="${120+i*92}" cy="582" r="14" fill="#d8261f" stroke="#fff" stroke-width="3"/>`).join("") +
  [[250,150],[400,150],[550,150]].map(([x,y])=>`<g><path d="M${x} 112V${y-20}" stroke="#555"/><ellipse cx="${x}" cy="${y}" rx="18" ry="24" fill="#e8342f" stroke="#fff" stroke-width="3"/><path d="M${x-12} ${y}h24" stroke="#ffd23d" stroke-width="2"/></g>`).join("") };

// 6 SEKOLAH
S[6] = { sea: ["#8fd0f2", "#2f8bd0"], pts: [[270, 410], [530, 410]], art:
  slab(70, 60, 660, 580, 30, "#86d36e", "#3f8f3f") +
  `<rect x="150" y="300" width="500" height="290" rx="140" fill="#d9774a" stroke="#fff" stroke-width="5"/><rect x="190" y="338" width="420" height="214" rx="106" fill="#86d36e" stroke="#fff" stroke-width="3"/><path d="M400 338V552M300 345V548M500 345V548" stroke="#fff" stroke-width="3" opacity=".6"/>` +
  `<rect x="140" y="92" width="520" height="168" fill="#f6e7c4" stroke="#b79a5c" stroke-width="4"/><rect x="120" y="76" width="560" height="26" fill="#b94a3a"/><rect x="330" y="52" width="140" height="52" fill="#f6e7c4" stroke="#b79a5c" stroke-width="4"/><circle cx="400" cy="108" r="30" fill="#fff" stroke="#6e4a2a" stroke-width="4"/><path d="M400 108V90M400 108L414 116" stroke="#333" stroke-width="3" stroke-linecap="round"/>` +
  [0,1,2,3,4,5].map(i=>`<rect x="${166+(i%3)*50+(i>2?270:0)}" y="130" width="34" height="44" fill="#a9dcff" stroke="#fff" stroke-width="3"/><rect x="${166+(i%3)*50+(i>2?270:0)}" y="190" width="34" height="44" fill="#a9dcff" stroke="#fff" stroke-width="3"/>`).join("") +
  `<rect x="372" y="180" width="56" height="80" fill="#8a5a2e" stroke="#4e2f12" stroke-width="3"/>` + tx(400, 172, 18, "学校", 'fill="#6e4a2a"') +
  `<path d="M690 130v-70" stroke="#777" stroke-width="5"/><path d="M692 62h50v30h-50z" fill="#fff" stroke="#ccc"/><circle cx="717" cy="77" r="9" fill="#d8261f"/>` +
  person(110, 400, "#e5486a", "#222", true) + person(690, 420, "#3b82e0") + tree(100, 560, 1) + tree(705, 560, 1) };

// 7 HOBI – skatepark
S[7] = { sea: ["#6a7cf0", "#2a2f8a"], pts: rows(5, [270, 470]), art:
  slab(70, 60, 660, 580, 26, "#a2abbb", "#4b5366") +
  `<g fill="none" stroke="rgba(0,0,0,.12)" stroke-width="3">${Array.from({length:7},(_,i)=>`<path d="M70 ${130+i*80}H730"/>`).join("")}</g>` +
  `<path d="M96 110H330Q330 200 220 200H96z" fill="#e8573a" stroke="#fff" stroke-width="4"/><path d="M470 110H704V200H580Q470 200 470 110z" fill="#3b82e0" stroke="#fff" stroke-width="4"/>` +
  `<rect x="96" y="560" width="280" height="56" rx="10" fill="#f0b83a" stroke="#fff" stroke-width="4"/><path d="M96 588H376" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/><rect x="450" y="545" width="254" height="14" rx="7" fill="#d9dde6" stroke="#555" stroke-width="3"/><path d="M470 559v40M580 559v40M690 559v40" stroke="#555" stroke-width="5"/>` +
  [[120,330,"#ff4fa3"],[690,340,"#33d6c4"],[110,470,"#ffd23d"],[700,480,"#ff7a3d"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="26" fill="${c}" opacity=".7"/>`).join("") + tx(400, 130, 36, "スケートパーク", 'fill="#fff" opacity=".6"') + tx(400, 590, 22, "SKATE PARK", 'fill="#fff" opacity=".5"') +
  person(520, 60, "#ff4fa3", "#222").replace(/translate\(520 60\)/, "translate(560 150)") + `<g font-size="40"><text x="150" y="168">🛹</text><text x="640" y="170">🎧</text><text x="230" y="610">🛼</text></g>` };

// 8 BELANJA – depato
S[8] = { sea: ["#e6c36a", "#9a6a14"], pts: [[270, 400], [530, 400]], art:
  slab(70, 60, 660, 580, 24, "#f3e7d0", "#9a7a44", "#fff") +
  `<g stroke="rgba(150,120,70,.25)" stroke-width="2">${Array.from({length:11},(_,i)=>`<path d="M${70+i*60} 60V640"/>`).join("")}${Array.from({length:10},(_,i)=>`<path d="M70 ${60+i*58}H730"/>`).join("")}</g>` +
  `<rect x="70" y="60" width="660" height="96" rx="24" fill="#2b2f4e"/><rect x="70" y="120" width="660" height="36" fill="#2b2f4e"/>` + tx(400, 126, 54, "DEPATO", 'fill="#ffd23d" letter-spacing="10"') + tx(400, 150, 14, "デパート · PUSAT BELANJA", 'fill="#cdd3f0"') +
  `<g transform="translate(110 200)"><path d="M0 120L170 0V30L0 150z" fill="#c8ccd6"/>${Array.from({length:10},(_,i)=>`<path d="M${i*17} ${120-i*12}L${i*17+10} ${114-i*12}" stroke="#777" stroke-width="3"/>`).join("")}</g>` + tx(195, 380, 14, "ESKALATOR", 'fill="#667"') +
  [[560,200],[650,200],[560,280],[650,280]].map(([x,y],i)=>`<rect x="${x}" y="${y}" width="76" height="64" rx="6" fill="${["#ff8fb1","#7ec8ff","#ffd23d","#9be29b"][i]}" stroke="#fff" stroke-width="3"/><text x="${x+38}" y="${y+44}" text-anchor="middle" font-size="32">${["👜","👟","🧸","🎁"][i]}</text>`).join("") +
  `<g fill="none" stroke="#777" stroke-width="4"><path d="M120 580h60l-12 -40h-40z"/><circle cx="130" cy="592" r="6"/><circle cx="170" cy="592" r="6"/><path d="M210 580h60l-12 -40h-40z"/><circle cx="220" cy="592" r="6"/><circle cx="260" cy="592" r="6"/></g>` + person(640, 500, "#e5486a", "#333", true) + person(560, 520, "#3b82e0") + `<g font-size="34"><text x="400" y="590">🛍️</text><text x="470" y="590">🛒</text></g>` };

// 9 ALAM – 4 musim
S[9] = { sea: ["#79c8f0", "#2b86c9"], pts: [[400, 360], [235, 215], [565, 215], [235, 510], [565, 510]], art:
  slab(70, 60, 660, 580, 40, "#fff", "#4a5b6e") +
  `<clipPath id="b9c"><rect x="70" y="60" width="660" height="580" rx="40"/></clipPath><g clip-path="url(#b9c)">` +
  `<defs><linearGradient id="b9a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd3e4"/><stop offset="1" stop-color="#bfe8a0"/></linearGradient><linearGradient id="b9b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe45c"/><stop offset="1" stop-color="#2fbf4a"/></linearGradient><linearGradient id="b9c2" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#a8431a"/><stop offset="1" stop-color="#f6b042"/></linearGradient><linearGradient id="b9d" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7fa6d6"/><stop offset="1" stop-color="#ffffff"/></linearGradient></defs>` +
  `<rect x="70" y="60" width="330" height="290" fill="url(#b9a)"/><rect x="400" y="60" width="330" height="290" fill="url(#b9b)"/><rect x="70" y="350" width="330" height="290" fill="url(#b9c2)"/><rect x="400" y="350" width="330" height="290" fill="url(#b9d)"/></g>` +
  `<path d="M400 60V640M70 350H730" stroke="rgba(255,255,255,.7)" stroke-width="5" stroke-dasharray="3 12" stroke-linecap="round"/>` +
  `<g>${[[110,100],[150,300],[330,110]].map(([x,y])=>tree(x,y,.9,"#ff9ec3")).join("")}${[[690,100],[700,300],[470,110]].map(([x,y])=>`<g transform="translate(${x} ${y})"><circle r="24" fill="#ffd23d"/><g stroke="#ffb300" stroke-width="4">${Array.from({length:8},(_,i)=>`<path d="M${Math.cos(i*.785)*30} ${Math.sin(i*.785)*30}L${Math.cos(i*.785)*40} ${Math.sin(i*.785)*40}"/>`).join("")}</g></g>`).slice(0,1).join("")}${[[640,150],[700,250],[470,300]].map(([x,y])=>tree(x,y,.9,"#2fa84a")).join("")}${[[110,400],[150,600],[330,410],[330,590]].map(([x,y])=>tree(x,y,.9,"#e8742a")).join("")}` +
  [[470,420],[690,450],[500,600],[700,600]].map(([x,y])=>`<g transform="translate(${x} ${y})"><ellipse cy="28" rx="26" ry="7" fill="rgba(60,90,130,.3)"/><circle cy="10" r="24" fill="#fff" stroke="#bcd" stroke-width="2"/><circle cy="-18" r="16" fill="#fff" stroke="#bcd" stroke-width="2"/><circle cx="-5" cy="-21" r="2" fill="#333"/><circle cx="5" cy="-21" r="2" fill="#333"/><path d="M0 -17l8 3" stroke="#f08a2e" stroke-width="3"/></g>`).slice(0,2).join("") + `</g>` +
  tx(140, 135, 70, "春", 'fill="#fff" opacity=".7"') + tx(660, 135, 70, "夏", 'fill="#fff" opacity=".7"') + tx(140, 440, 70, "秋", 'fill="#fff" opacity=".6"') + tx(660, 440, 70, "冬", 'fill="#4a6a9a" opacity=".55"') +
  tx(190, 330, 18, "SEMI", 'fill="#c0527d"') + tx(610, 330, 18, "PANAS", 'fill="#1f7a35"') + tx(190, 628, 18, "GUGUR", 'fill="#fff" opacity=".9"') + tx(610, 628, 18, "SALJU", 'fill="#3a5a86"') };

// 10 TUBUH & KESEHATAN – rumah sakit
S[10] = { sea: ["#a8e0e8", "#2a9aa8"], pts: [[400, 250], [250, 450], [550, 450]], art:
  slab(70, 60, 660, 580, 28, "#f4fbfb", "#7aa3a8") +
  `<rect x="70" y="60" width="660" height="70" rx="28" fill="#2aa7a0"/><rect x="70" y="100" width="660" height="30" fill="#2aa7a0"/>` + tx(400, 110, 36, "病院 · KLINIK", 'fill="#fff"') +
  `<g fill="#e5342f" opacity=".16"><rect x="365" y="270" width="70" height="230" rx="10"/><rect x="290" y="350" width="220" height="70" rx="10"/></g>` +
  [[130,190],[130,330],[670,190],[670,330]].map(([x,y])=>`<g><rect x="${x-34}" y="${y-18}" width="68" height="110" rx="10" fill="#fff" stroke="#9ccdd2" stroke-width="3"/><rect x="${x-30}" y="${y-14}" width="60" height="42" rx="8" fill="#bde9ee"/><rect x="${x-30}" y="${y+30}" width="60" height="58" rx="6" fill="#7fc4d0"/></g>`).join("") +
  `<path d="M100 560H700" stroke="#2aa7a0" stroke-width="12" stroke-dasharray="26 14"/><g font-size="38"><text x="120" y="610">🪴</text><text x="660" y="610">🪴</text><text x="250" y="620">⚕️</text><text x="520" y="620">🩺</text></g>` };

// 11 PERASAAN – taman 2 orang
S[11] = { sea: ["#ffc0d8", "#d35b95"], pts: [[400, 330]], art:
  slab(70, 60, 660, 580, 60, "#8fdc78", "#3d9a45") +
  `<path d="M120 560Q300 400 400 450T690 150" fill="none" stroke="#efdcae" stroke-width="40" stroke-linecap="round"/><path d="M120 560Q300 400 400 450T690 150" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="4 12" stroke-linecap="round"/>` +
  `<ellipse cx="610" cy="470" rx="90" ry="55" fill="#7ac6ee" stroke="#fff" stroke-width="5"/><ellipse cx="600" cy="462" rx="60" ry="32" fill="rgba(255,255,255,.3)"/><text x="585" y="478" font-size="30">🦆</text><text x="630" y="488" font-size="24">🦆</text>` +
  `<g transform="translate(150 200)"><rect x="-50" y="-4" width="100" height="14" rx="5" fill="#8a5a2e"/><rect x="-50" y="-34" width="100" height="10" rx="5" fill="#8a5a2e"/><path d="M-44 10v20M44 10v20" stroke="#5e3a18" stroke-width="6"/></g>` +
  tree(110, 110, 1.2, "#ff9ec3") + tree(690, 120, 1.2, "#3da05a") + tree(120, 590, 1.1, "#3da05a") + tree(300, 130, 1, "#ff9ec3") +
  person(335, 450, "#3b82e0", "#2a1a10") + person(465, 450, "#ff6fa5", "#5a2a10", true) + `<path d="M400 440q-14-18 0-28q14 10 0 28z" fill="#ff4f7b" transform="translate(0 -8) scale(1.7) translate(-240 220) translate(-160 -150)" opacity="0"/><g font-size="44"><text x="378" y="412">💖</text></g>` +
  `<g>${[[220,300,"#ff7aa8"],[600,300,"#ffd23d"],[250,590,"#fff"],[560,600,"#ff7aa8"],[670,250,"#fff"]].map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="8" fill="${c}"/><circle cx="${x}" cy="${y}" r="3" fill="#f08a2e"/>`).join("")}</g>` };

// 12 KOTA – kota/jalan/negara
S[12] = { sea: ["#7fa8d8", "#2c4f8a"], pts: [[220, 215], [560, 215], [400, 470]], art:
  slab(70, 60, 660, 580, 26, "#6f7585", "#2f3442") +
  `<rect x="70" y="300" width="660" height="70" fill="#3b404e"/><path d="M70 335H730" stroke="#ffd23d" stroke-width="4" stroke-dasharray="26 18"/><rect x="330" y="60" width="70" height="580" fill="#3b404e"/><path d="M365 60V640" stroke="#ffd23d" stroke-width="4" stroke-dasharray="26 18" opacity="0"/>` +
  Array.from({ length: 8 }, (_, i) => `<rect x="${340 + (i % 2) * 30}" y="${310 + Math.floor(i / 2) * 14}" width="0" height="0"/>`).join("") + Array.from({ length: 6 }, (_, i) => `<rect x="${344 + i * 0}" y="${312 + i * 0}" width="0" height="0"/>`).join("") +
  Array.from({ length: 6 }, (_, i) => `<rect x="${336 + i * 10}" y="300" width="7" height="70" fill="#fff" opacity=".85"/>`).join("") +
  [[100,80,110,150,"#e8736a"],[230,60,90,170,"#f5c04e"],[430,70,100,160,"#6fb6e8"],[560,90,110,140,"#9a8de0"],[100,400,120,130,"#5fc2a0"],[250,420,70,170,"#f08fb1"],[560,520,130,100,"#f1a05a"]].map(([x,y,w,h,c])=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${c}" stroke="#fff" stroke-width="3"/>${Array.from({length:Math.floor(h/36)},(_,j)=>`<rect x="${x+10}" y="${y+10+j*34}" width="${w-20}" height="16" rx="3" fill="rgba(255,255,255,.55)"/>`).join("")}`).join("") +
  `<g transform="translate(200 335) rotate(90)">${car(0, 0, "#e04b4b", 34, 64)}</g><g transform="translate(560 335) rotate(-90)">${car(0, 0, "#2f7bd8", 34, 64)}</g>` +
  `<g transform="translate(650 580)"><path d="M0 0V-60" stroke="#ccc" stroke-width="4"/><rect x="2" y="-60" width="46" height="14" fill="#fff"/><rect x="2" y="-60" width="46" height="7" fill="#d8261f"/><path d="M0 0V0" /></g><g transform="translate(620 560)"><path d="M0 0V-60" stroke="#ccc" stroke-width="4"/><rect x="2" y="-60" width="46" height="30" fill="#fff" stroke="#ddd"/><circle cx="25" cy="-45" r="9" fill="#d8261f"/></g>` + tree(110, 600, .9) + tree(380, 610, .9) };

// 13 KERJA – kantor
S[13] = { sea: ["#94a3c8", "#3a4a7e"], pts: rows(6, [250, 450]), art:
  slab(70, 60, 660, 580, 22, "#6c7aa0", "#2f3b5c") +
  `<g stroke="rgba(255,255,255,.07)" stroke-width="2">${Array.from({length:12},(_,i)=>`<path d="M${70+i*55} 60V640"/>`).join("")}</g>` +
  `<rect x="150" y="76" width="500" height="64" rx="8" fill="#fff" stroke="#9aa6c4" stroke-width="4"/><path d="M180 126l40-30 40 18 50-38 60 26 70-30" fill="none" stroke="#2f7bd8" stroke-width="5"/>` + tx(560, 112, 20, "会社", 'fill="#d8261f"') +
  [[150,395],[400,395],[650,395],[150,595],[400,595],[650,595]].map(([x,y])=>`<rect x="${x-62}" y="${y-30}" width="124" height="62" rx="8" fill="#c9985a" stroke="#7a5528" stroke-width="3"/><rect x="${x-24}" y="${y-24}" width="48" height="32" rx="4" fill="#222"/><rect x="${x-20}" y="${y-20}" width="40" height="24" fill="#6fd0ff"/><rect x="${x+30}" y="${y-18}" width="22" height="28" fill="#fff"/><circle cx="${x}" cy="${y+46}" r="15" fill="#444"/>`).join("") +
  `<g font-size="40"><text x="96" y="150">🪴</text><text x="660" y="150">🪴</text><text x="96" y="620">🌿</text><text x="670" y="620">🖨️</text></g>` };

// 14 DOKUMEN
S[14] = { sea: ["#d8b07a", "#7a4f20"], pts: [[235, 300], [565, 300], [400, 480]], art:
  slab(70, 60, 660, 580, 22, "#9a6a36", "#4d2f12") +
  `<g stroke="rgba(60,30,5,.25)" stroke-width="2">${Array.from({length:12},(_,i)=>`<path d="M70 ${100+i*46}H730"/>`).join("")}</g>` +
  [[160,110,-6],[420,100,4],[560,420,-8]].map(([x,y,r])=>`<g transform="translate(${x} ${y}) rotate(${r})"><rect width="170" height="210" fill="#fff" stroke="#c9c2b0" stroke-width="3"/>${Array.from({length:9},(_,i)=>`<rect x="14" y="${22+i*20}" width="${i%3==2?90:142}" height="6" rx="3" fill="#c9d1e0"/>`).join("")}<rect x="14" y="8" width="60" height="9" fill="#2f7bd8"/></g>`).join("") +
  `<g transform="translate(610 190)"><circle r="46" fill="none" stroke="#d8261f" stroke-width="7" opacity=".85"/><circle r="34" fill="none" stroke="#d8261f" stroke-width="3" opacity=".85"/>${tx(0, 10, 28, "印", 'fill="#d8261f" opacity=".9"')}</g>` +
  `<g transform="translate(130 540)"><rect width="110" height="76" rx="10" fill="#444"/><rect x="10" y="10" width="90" height="20" rx="4" fill="#9be29b"/>${Array.from({length:9},(_,i)=>`<circle cx="${22+(i%3)*30}" cy="${44+Math.floor(i/3)*10}" r="5" fill="#ccc"/>`).join("")}</g>` +
  `<g font-size="44"><text x="660" y="560">💴</text><text x="600" y="610">🪙</text><text x="300" y="610">🖋️</text><text x="190" y="170">📎</text></g>` };

export function getScene(n) { return S[n] || null; }
