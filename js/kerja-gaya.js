/* KERJA · GAYA — tampilan layar kerja sambilan (kerja-mesin.js). */
export const CSS = `
.kj{position:fixed;inset:0;z-index:10050;background:#101935;display:flex;justify-content:center;color:#2a2140;font-size:15px}
.kj-kotak{width:min(620px,100%);height:100%;display:flex;flex-direction:column;background:#fff8ef;overflow:hidden}
.kj header{display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:#2c3566;color:#fff}
.kj header>b{flex:1;min-width:0;font-size:14px;line-height:1.3}
.kj header button{flex:none;min-width:44px;height:40px;border:2px solid #9fb4ff;border-radius:12px;background:#1b2347;color:#fff;font:inherit;font-weight:800;cursor:pointer}
.kj-waktu{font-weight:800;background:#1b2347;border-radius:10px;padding:4px 8px;font-variant-numeric:tabular-nums;white-space:nowrap}
.kj-panggung{position:relative;flex:none;height:clamp(230px,40vh,400px);overflow:hidden;border-bottom:3px solid #2c3566}
.kj-panggung .kj-kilat{position:absolute;inset:0;background:#fff;z-index:3;pointer-events:none;animation:kj-kilat .6s ease-out both}
@media (max-height:520px){.kj-panggung{height:46vh}}
.kj-panel{flex:1;min-height:0;overflow:auto;padding:12px 12px calc(18px + env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:10px;-webkit-overflow-scrolling:touch}
.kj-panel>*{flex:none}
.kj-panel p{margin:0}
.kj rt{font-size:.58em}
.kj-tahap{font-weight:800;color:#7a6aa8;text-transform:uppercase;letter-spacing:.06em}
.kj-soal{font-size:16px;line-height:1.5}
.kj-arti{color:#6a5f85;font-size:14px}
.kj-jp{font-size:17px;line-height:2}
.kj-balon{display:flex;gap:10px;align-items:flex-start}
.kj-balon>div{flex:1;min-width:0;background:#fff;border:2px solid #d9cdf0;border-radius:4px 16px 16px 16px;padding:8px 12px}
.kj-muka{flex:none;width:54px;height:54px;border-radius:50%;overflow:hidden;background:#e9e2fb;border:2px solid #b8a6e6}
.kj-muka img{width:100%;height:100%;object-fit:cover;object-position:top}
.kj-muka svg{width:150%;height:auto;margin:-6% 0 0 -25%;display:block}
.kj-spk{background:none;border:0;font-size:16px;cursor:pointer;padding:2px 6px}
.kj-btn{min-height:46px;padding:8px 12px;border:2px solid #b8a6e6;border-radius:14px;background:#fff;color:#2a2140;font:inherit;font-weight:700;cursor:pointer;line-height:1.7;box-shadow:0 3px 0 #b8a6e6}
.kj-btn:active{transform:translateY(2px);box-shadow:0 1px 0 #b8a6e6}
.kj-btn small{display:block;font-weight:500;font-size:12px;line-height:1.35;color:#6a5f85}
.kj-btn small[hidden]{display:none}
.kj-btn:disabled{opacity:.55;cursor:default;box-shadow:none}
.kj-btn.utama{background:linear-gradient(#5b8cff,#3761d8);border-color:#243f96;color:#fff;box-shadow:0 4px 0 #243f96}
.kj-btn.utama small{color:#e2eaff}
.kj-btn.ok{background:#d9f2dc;border-color:#48a25a;opacity:1}
.kj-btn.salah{background:#ffe0e0;border-color:#d96b6b}
.kj-pil{display:flex;flex-direction:column;gap:8px}
.kj-pil.baris{flex-direction:row;flex-wrap:wrap;justify-content:center}
.kj-grid,.kj-kartu,.kj-hari{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}
.kj-hari{grid-template-columns:1fr}
.kj-grid i{display:block;font-style:normal;font-size:30px;line-height:1.2}
.kj-kartu{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.kj-atur{margin:0;padding-left:22px;display:flex;flex-direction:column;gap:8px;line-height:1.8}
.kj-info{min-height:1.4em;font-weight:700;color:#3d3263}
.kj-info:empty{min-height:0}
.kj-ukur{position:relative;height:26px;border-radius:99px;background:#e4ddf5;border:2px solid #7a6aa8;overflow:hidden}
.kj-ukur u{position:absolute;top:0;bottom:0;background:#52c878}
.kj-ukur s{position:absolute;top:0;bottom:0;width:6px;margin-left:-3px;background:#d6336c}
.kj-struk{list-style:none;margin:0;padding:8px 12px;background:#fff;border:2px dashed #b8a6e6;border-radius:8px}
.kj-struk li{display:flex;justify-content:space-between;gap:8px;line-height:2}
.kj-uang{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.kj-uang .kj-btn{padding:6px 0;background:#f3f0e6}
.kj-nampan{display:flex;flex-wrap:wrap;align-items:center;gap:4px;min-height:52px;background:#d8cbb0;border-radius:12px;padding:8px}
.kj-nampan span{display:inline-grid;place-items:center;width:38px;height:38px;border-radius:50%;background:#e9e9ee;border:2px solid #8a8a98;font-size:11px;font-weight:800}
.kj-nampan span.kertas{width:56px;border-radius:5px;background:#dcefd8}
.kj-nampan b{margin-left:auto;font-size:17px}
.kj-saus{display:flex;justify-content:center}.kj-omu{width:min(60vw,210px)}
.kj-omu path{stroke-dasharray:1;animation:kj-coret 1.6s ease-in-out both}
@keyframes kj-coret{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.kj-saus~.kj-pil .kj-btn svg{width:56px;height:50px;display:block}
.kj-slip{font-size:18px;line-height:2.1;background:#fffdf2;border:2px solid #d9b44a;border-radius:8px;padding:6px 12px}
.kj-rapor{text-align:center;display:flex;flex-direction:column;gap:6px}
.kj-bintang{font-size:32px;letter-spacing:6px}
.kj-gaji{font-size:22px;font-weight:800;color:#1e7a3a}.kj-gaji small{display:block;font-size:12px;color:#6a5f85;font-weight:500}
.kj-ijazah{text-align:center;background:#fffdf5;border:6px double #b8892e;border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:4px}
.kj-ijazah h3{margin:0;font-size:28px;letter-spacing:.2em;color:#7a5512}.kj-ijazah b{font-size:19px}.kj-ijazah small{color:#6a5f85;line-height:1.5}
/* 3D: adegan penuh selayar, judul & panel menimpa seperti adegan di game lain */
.kj-3d .kj-kotak{position:relative;width:100%;background:#0d1c36}
.kj-3d header{position:absolute;left:0;right:0;top:0;z-index:20;background:rgba(9,28,64,.72)}
.kj-3d .kj-panggung{position:absolute;inset:0;height:auto;border:0}
.kj-3d .kj-panel{position:absolute;left:50%;transform:translateX(-50%);bottom:0;z-index:20;width:min(620px,100%);max-height:56%;flex:none;background:rgba(255,248,239,.96);border-radius:20px 20px 0 0;border-top:3px solid #7db7ff;box-shadow:0 -8px 30px rgba(4,12,34,.45)}
.kj-3d .kj-saus{display:none}
#kj #dn-3d .mn-atas,#kj #dn-3d .mn-bawah{display:block;visibility:hidden;padding:0;top:0;pointer-events:none}
#kj #dn-3d .mn-bawah{top:auto}
#kj #dn-3d .mn-atas>*,#kj #dn-3d .mn-bawah>*{display:none}
@media (prefers-reduced-motion:reduce){.kj-omu path{animation:none;stroke-dasharray:none}}`;
