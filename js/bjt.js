/* =====================================================================
 * BJT MASTER MODULE — Business Japanese Proficiency Test (読解 + 聴解・聴読解)
 * Terintegrasi penuh ke SHIROSE NIHONGO:
 *   - 10 Paket Ujian (251 soal: 124 読解 + 127 聴解/聴読解 hasil audit Whisper)
 *   - Audio asli R2 (https://media.shirosenihongo.com/audio/choukai/bjt/*.mp3) + TTS Jepang
 *   - Pembahasan bisa dipencet → masuk ke Pembelajaran (Modal Cepat + Flashcard Deck)
 *   - Script audio Whisper bisa dipencet → keluar pembahasan per baris setelah selesai menjawab
 *   - Engine Flashcard (1.052 kosakata terurut frekuensi) & Engine Silabus (5 Unit + 81 Bunpou/Keigo)
 *   - Kontrol akses per siswa: canAccessLevel("bjt") (diatur guru di teacher.html & siswa-hub.js)
 * ===================================================================== */

let CTX = null; // { FB, state, canAccessLevel }
export function initBjt(ctx) { CTX = ctx; }

const R2_AUDIO_BASE = "https://media.shirosenihongo.com/audio/choukai/bjt";
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = () => CTX?.state?.user?.uid || "guest";
const LS_KEY = () => `shirose-bjt-v1:${uid()}`;

const DATA = { loaded: false, loading: null, reading: [], listening: [], flashcards: [], bunpou: [], sumizumi: { kata: [], bunpou: [], kataByW: {}, bpByP: {} }, svgCache: {}, syllabus: null, manifest: [], level: {}, kelas: {}, srs: {}, fcById: {}, fcByWord: {} };

const ST = {
  tab: "ujian", // 'ujian' | 'flashcard' | 'silabus' | 'rangkuman'
  mode: "study", // 'study' | 'exam'
  examSubmitted: false,
  examId: null, // null = pilih paket, string = sedang buka paket
  qIndex: 0,
  subtitleMode: "hidden", // 'hidden' | 'jp' | 'bilingual'
  openScript: {},
  answers: {},
  revealed: {},
  bookmarks: {},
  mastered: {},
  materi: "semua",
  kelas: "all",
  nomor: -1,
  status: "all",
  fcSearch: "",
  fcDeckIds: null,
  fcDeckTitle: "",
  fcSource: null, // { examId, qIndex }
  fcIndex: 0,
  fcFlipped: false,
  silSearch: "",
  sumSearch: "",
  ttsRate: 1.0,
  ttsPlaying: false,
  ttsCancel: false,
  simpan: {},      // kata dari ujian yang dimasukkan ke hafalan: fcId → true
  saring: "all",   // saringan review setelah ujian
  bpSearch: "",
  bagian: "all",
  view: "setup",   // setup → run → result (alur ujian ala JLPT)
  hasil: {},       // riwayat nilai per paket: examId → [hasil]
  mJenis: "kosakata", mKelas: "all", mBlok: 0, mCari: "",
  hari: null,        // silabus: hari yang dibuka
  hariSelesai: {},
  modal: null,
  level: "j2"        // tingkat belajar: j2 (dasar) atau j1 (susah)       // indeks bunpou yang sedang tampil, untuk geser-geser di modal
};

let _audioStopTimer = null;

function loadLocal() {
  try {
    const raw = localStorage.getItem(LS_KEY());
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p.answers) ST.answers = p.answers;
    if (p.revealed) ST.revealed = p.revealed;
    if (p.bookmarks) ST.bookmarks = p.bookmarks;
    if (p.mastered) ST.mastered = p.mastered;
    if (p.simpan) ST.simpan = p.simpan;
    if (p.hasil) ST.hasil = p.hasil;
    if (p.hariSelesai) ST.hariSelesai = p.hariSelesai;
    if (p.level) ST.level = p.level;
  } catch (e) {}
}

function saveLocal() {
  try {
    localStorage.setItem(LS_KEY(), JSON.stringify({
      answers: ST.answers,
      revealed: ST.revealed,
      bookmarks: ST.bookmarks,
      mastered: ST.mastered,
      simpan: ST.simpan,
      hasil: ST.hasil,
      hariSelesai: ST.hariSelesai,
      level: ST.level
    }));
  } catch (e) {}
}

// Susunan BJT asli: 80 soal = 聴解 25 + 聴読解 25 + 読解 30.
const FORMAT = [
  { skill: "listening", nama: "聴解", menit: 45, bagian: [["場面把握", "Part 1 Sec 1", 5], ["発言聴解", "Part 1 Sec 2", 10], ["総合聴解", "Part 1 Sec 3", 10]] },
  { skill: "listening_reading", nama: "聴読解", menit: 30, bagian: [["状況把握", "状況把握", 5], ["資料聴読解", "資料・データ", 10], ["総合聴読解", "総合聴読解", 10]] },
  { skill: "reading", nama: "読解", menit: 30, bagian: [["語彙・文法", "セクション1", 10], ["表現読解", "セクション2", 10], ["総合読解", "セクション3", 10]] }
];
const lvSoal = (id) => DATA.level.soal?.[id] || "j2";
const kataLevel = () => DATA.flashcards.filter(f => (DATA.level.kata?.[f.id] || "j2") === ST.level);
const bunpouLevel = () => DATA.bunpou.map((_, i) => i).filter(i => (DATA.level.bunpou?.[DATA.bunpou[i].pola] || "j2") === ST.level);

// Paket disusun dari bank soal per tingkat; bagian yang soalnya kurang dilengkapi dari tingkat satunya.
function susunPaket() {
  const semua = getAllQuestions(), paket = [];
  for (const level of ["j2", "j1"]) {
    const perSkill = FORMAT.map(f => {
      const bagian = f.bagian.map(([, cari, n]) => {
        const qs = semua.filter(q => q.section_name.includes(cari));
        return { n, sendiri: qs.filter(q => lvSoal(q.id) === level), lain: qs.filter(q => lvSoal(q.id) !== level) };
      });
      const banyak = Math.max(1, Math.floor(bagian.reduce((t, b) => t + b.sendiri.length, 0) / bagian.reduce((t, b) => t + b.n, 0)));
      return Array.from({ length: banyak }, (_, i) => bagian.flatMap(b => {
        const pakai = b.sendiri.slice(i * b.n, (i + 1) * b.n);
        return pakai.concat(b.lain.slice(i * b.n, i * b.n + b.n - pakai.length)).map(q => q.id);
      }));
    });
    const tambah = (skill, no, nama, menit, ids) => paket.push({ exam_id: `${level}-${skill}-${no}`, level, skill, title: `${level.toUpperCase()} · ${nama} ${no}`, question_count: ids.length, recommended_minutes: menit, question_ids: ids });
    for (let i = 0; i < Math.min(...perSkill.map(x => x.length)); i++) tambah("full", i + 1, "Simulasi penuh", 105, perSkill.flatMap(x => x[i]));
    FORMAT.forEach((f, k) => perSkill[k].forEach((ids, i) => tambah(f.skill, i + 1, f.nama, f.menit, ids)));
  }
  return paket;
}

async function ensureData() {
  if (DATA.loaded) return;
  if (!DATA.loading) {
    DATA.loading = Promise.all([
      fetch("./data/bjt/reading_bank.json").then(r => r.json()),
      fetch("./data/bjt/listening_bank.json?v=20261227k").then(r => r.json()),
      fetch("./data/bjt/flashcards_index.json?v=20261227o").then(r => r.json()),
      fetch("./data/bunpou-bjt.json?v=20270101a").then(r => r.json()),
      fetch("./data/bjt/syllabus_bjt.json").then(r => r.json()),
      fetch("./data/bjt/level.json").then(r => r.json()),
      fetch("./data/bjt/kelas_kata.json").then(r => r.json()),
      fetch("./data/bjt/kamus_sumizumi.json?v=20270102b").then(r => r.ok ? r.json() : { kata: [], bunpou: [] }).catch(() => ({ kata: [], bunpou: [] })),
    ]).then(([r, l, fc, bp, syl, level, kelas, sz]) => {
      DATA.kelas = kelas;
      DATA.reading = r;
      DATA.listening = l;
      DATA.flashcards = fc;
      DATA.bunpou = bp;
      DATA.syllabus = syl;
      DATA.level = level;
      const szKata = sz?.kata || [], szBp = sz?.bunpou || [];
      DATA.sumizumi = { kata: szKata, bunpou: szBp, kataByW: {}, bpByP: {} };
      szKata.forEach(x => { DATA.sumizumi.kataByW[x.w] = x; });
      szBp.forEach(x => { DATA.sumizumi.bpByP[x.p] = x; });
      DATA.manifest = susunPaket();
      fc.forEach(x => { DATA.fcById[x.id] = x; DATA.fcByWord[x.front_jp] = x; });
      _kamusAll = null;
      DATA.loaded = true;
    }).catch(e => { DATA.loading = null; throw e; });
  }
  await DATA.loading;
}

function hasBjtAccess() {
  if (!CTX?.state?.user) return false;
  if (CTX.FB?.userIsGuru && CTX.FB.userIsGuru()) return true;
  if (CTX.canAccessLevel) return CTX.canAccessLevel("bjt");
  return CTX.state?.siswa?.aksesBjt === true;
}

function fmtSec(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

function estLevel(pct) {
  if (pct >= 88) return "J1+ (600–800)";
  if (pct >= 75) return "J1 (530–599)";
  if (pct >= 62) return "J2 (420–529)";
  if (pct >= 48) return "J3 (320–419)";
  if (pct >= 32) return "J4 (200–319)";
  return "J5 (0–199)";
}

function r2AudioUrl(relPath) {
  if (!relPath) return "";
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const fn = relPath.split("/").pop();
  return `${R2_AUDIO_BASE}/${encodeURIComponent(fn)}`;
}

function getAllQuestions() {
  return [...DATA.reading, ...DATA.listening];
}

function getQuestionsForExam(examId) {
  const meta = DATA.manifest.find(m => m.exam_id === examId);
  if (!meta) return [];
  const map = new Map(getAllQuestions().map(q => [q.id, q]));
  return (meta.question_ids || []).map(id => map.get(id)).filter(Boolean);
}

function findExamOfQuestion(qId) {
  for (const m of DATA.manifest) {
    const idx = (m.question_ids || []).indexOf(qId);
    if (idx >= 0) return { examId: m.exam_id, qIndex: idx };
  }
  return null;
}

function findFc(wordOrId) {
  if (!wordOrId) return null;
  if (DATA.fcById[wordOrId]) return DATA.fcById[wordOrId];
  if (DATA.fcByWord[wordOrId]) return DATA.fcByWord[wordOrId];
  const clean = String(wordOrId).replace(/[〜～（）()]/g, "").trim();
  return DATA.flashcards.find(f => f.front_jp.includes(clean) || clean.includes(f.front_jp.replace(/[〜～]/g, ""))) || null;
}

function stopTts() {
  ST.ttsCancel = true;
  ST.ttsPlaying = false;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  const b = document.getElementById("bjt-tts-btn");
  if (b) b.textContent = "▶ Putar TTS Jepang (Sinkron Subtitle)";
  highlightSub(-1);
}

function speakJp(text) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(String(text || ""));
  u.lang = "ja-JP";
  u.rate = ST.ttsRate;
  const voices = window.speechSynthesis.getVoices().filter(v => (v.lang || "").toLowerCase().startsWith("ja"));
  const pref = voices.find(v => /nanami|haruka|ayumi|google.*日本語|kyoko/i.test(v.name)) || voices[0];
  if (pref) u.voice = pref;
  window.speechSynthesis.speak(u);
}

function playTtsSeq(segs) {
  if (!("speechSynthesis" in window) || !segs.length) return;
  const audioEl = document.getElementById("bjt-audio");
  if (audioEl && !audioEl.paused) audioEl.pause();
  stopTts();
  ST.ttsCancel = false;
  ST.ttsPlaying = true;
  const b = document.getElementById("bjt-tts-btn");
  if (b) b.textContent = "⏹ Stop TTS";
  const voices = window.speechSynthesis.getVoices().filter(v => (v.lang || "").toLowerCase().startsWith("ja"));
  const pref = voices.find(v => /nanami|haruka|ayumi|google.*日本語|kyoko/i.test(v.name)) || voices[0];

  const step = (i) => {
    if (ST.ttsCancel || i >= segs.length) { stopTts(); return; }
    highlightSub(i);
    const u = new SpeechSynthesisUtterance(segs[i].jp || "");
    u.lang = "ja-JP";
    u.rate = ST.ttsRate;
    if (pref) u.voice = pref;
    u.onend = () => { if (!ST.ttsCancel) step(i + 1); };
    u.onerror = () => { if (!ST.ttsCancel) step(i + 1); };
    window.speechSynthesis.speak(u);
  };
  step(0);
}

function playClip(startSec, endSec) {
  const el = document.getElementById("bjt-audio");
  if (!el) return;
  stopTts();
  if (_audioStopTimer) { clearTimeout(_audioStopTimer); _audioStopTimer = null; }
  el.currentTime = Math.max(0, Number(startSec || 0));
  el.play();
  const ms = Math.max(600, ((Number(endSec || 0) - Number(startSec || 0)) / (el.playbackRate || 1)) * 1000 + 250);
  if (endSec > startSec) {
    _audioStopTimer = setTimeout(() => { if (!el.paused) el.pause(); }, ms);
  }
}

function highlightSub(idx) {
  document.querySelectorAll(".bjt-sub-line").forEach((el, i) => {
    el.classList.toggle("active", i === idx);
    if (i === idx) el.scrollIntoView({ block: "nearest", behavior: "smooth" });
  });
}

function clickableExplainHtml(text, vocabNotes = []) {
  let html = esc(text || "");
  const terms = [];
  const seen = new Set();
  for (const v of (vocabNotes || [])) {
    const w = (v.word || "").trim();
    if (!w || seen.has(w)) continue;
    const clean = w.replace(/[〜～（）()]/g, "").split(/[／/・]/)[0].trim();
    if (clean.length >= 2) {
      seen.add(w);
      terms.push({ match: clean, word: w, fcId: v.fc_id || "" });
    }
  }
  terms.sort((a, b) => b.match.length - a.match.length);
  for (const t of terms) {
    const re = new RegExp(esc(t.match).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g");
    html = html.replace(re, `<button type="button" class="bjt-inline-term" onclick="window.__bjtModal('${esc(t.word).replace(/'/g, "\\'")}','${esc(t.fcId)}')" title="Klik untuk pelajari">${esc(t.match)}</button>`);
  }
  return html;
}

const CSS = `<style>
.bjt-wrap{max-width:1120px;margin:0 auto;}
.bjt-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 16px;}
.bjt-tabs button{flex:1 1 140px;padding:10px 12px;border-radius:12px;border:1px solid var(--border);background:rgba(42,50,112,.45);color:var(--gray);font-weight:700;cursor:pointer;font-size:13.5px;}
.bjt-tabs button.on{background:linear-gradient(135deg,var(--pink),var(--pink-dark));border-color:var(--pink);color:#fff;}
.bjt-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px;}
.bjt-card{background:rgba(31,38,80,.78);border:1px solid var(--border-light);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px;transition:transform .14s,border-color .14s;}
.bjt-card.click{cursor:pointer;} .bjt-card.click:hover{transform:translateY(-2px);border-color:var(--pink);}
.bjt-tag{display:inline-block;padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;background:rgba(239,106,154,.18);color:var(--pink-light);border:1px solid rgba(239,106,154,.4);}
.bjt-tag.g{background:rgba(16,185,129,.16);color:#34d399;border-color:rgba(16,185,129,.4);}
.bjt-tag.w{background:rgba(245,158,11,.16);color:#fbbf24;border-color:rgba(245,158,11,.4);}
.bjt-tag.b{background:rgba(34,211,238,.14);color:#67e8f9;border-color:rgba(34,211,238,.35);}
.bjt-tag.r{background:rgba(239,68,68,.16);color:#f87171;border-color:rgba(239,68,68,.4);}
.bjt-bar{height:7px;background:rgba(0,0,0,.3);border-radius:999px;overflow:hidden;}
.bjt-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--pink),var(--gold));}
.bjt-qgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(42px,1fr));gap:5px;margin:10px 0 14px;}
.bjt-qnum{padding:6px 2px;border-radius:8px;border:1px solid var(--border);background:rgba(13,16,36,.5);color:#fff;font-size:12px;font-weight:700;cursor:pointer;}
.bjt-qnum.cur{border-color:var(--gold);box-shadow:0 0 0 2px rgba(255,215,0,.35);}
.bjt-qnum.ans{background:rgba(34,211,238,.2);border-color:var(--cyan);}
.bjt-qnum.ok{background:rgba(16,185,129,.22);border-color:var(--green);color:#6ee7b7;}
.bjt-qnum.ng{background:rgba(239,68,68,.22);border-color:var(--red);color:#fca5a5;}
.bjt-passage{background:rgba(13,16,36,.65);border:1px solid var(--border-light);border-left:4px solid var(--pink);border-radius:12px;padding:16px;white-space:pre-wrap;line-height:1.85;font-size:15.5px;margin:12px 0;}
.bjt-opt{display:flex;gap:10px;align-items:flex-start;width:100%;text-align:left;padding:13px 14px;border-radius:12px;border:1.5px solid var(--border-light);background:rgba(22,27,54,.8);color:#fff;cursor:pointer;font-size:15px;margin-bottom:8px;}
.bjt-opt:hover{border-color:var(--pink);}
.bjt-opt.sel{border-color:var(--cyan);background:rgba(34,211,238,.14);}
.bjt-opt.ok{border-color:var(--green);background:rgba(16,185,129,.18);}
.bjt-opt.ng{border-color:var(--red);background:rgba(239,68,68,.18);}
.bjt-optn{min-width:26px;height:26px;border-radius:7px;background:rgba(255,255,255,.1);display:inline-flex;align-items:center;justify-content:center;font-weight:800;font-size:13px;}
.bjt-audio-box{background:rgba(13,16,36,.65);border:1px solid var(--border-light);border-radius:14px;padding:14px;margin:12px 0;}
.bjt-audio-box audio{width:100%;margin:8px 0;}
.bjt-sub-box{max-height:260px;overflow-y:auto;background:rgba(8,10,24,.7);border:1px solid var(--border);border-radius:10px;padding:8px;margin-top:8px;}
.bjt-sub-line{display:grid;grid-template-columns:46px 1fr auto;gap:8px;padding:7px 8px;border-radius:8px;cursor:pointer;align-items:start;}
.bjt-sub-line:hover{background:rgba(42,50,112,.45);}
.bjt-sub-line.active{background:rgba(239,106,154,.22);border-left:3px solid var(--pink);}
.bjt-box{background:rgba(13,16,36,.55);border:1px solid var(--border-light);border-radius:12px;padding:14px;margin-top:12px;}
.bjt-box h4{margin:0 0 8px;font-size:13.5px;color:var(--gold);text-transform:uppercase;letter-spacing:.04em;}
.bjt-inline-term{display:inline;background:rgba(34,211,238,.15);color:#67e8f9;border:1px solid rgba(34,211,238,.38);border-radius:5px;padding:0 5px;font-weight:700;cursor:pointer;font-size:.96em;margin:0 1px;line-height:1.5;}
.bjt-inline-term:hover{background:var(--cyan);color:#0d1024;}
.bjt-inline-term.bp{background:rgba(245,158,11,.18);color:#fcd34d;border-color:rgba(245,158,11,.48);text-decoration:underline dotted rgba(252,211,77,.65);}
.bjt-inline-term.bp:hover{background:var(--gold);color:#0d1024;}
.bjt-inline-term.sz{background:rgba(139,92,246,.12);color:#ddd6fe;border:1px dashed rgba(167,139,250,.4);font-weight:600;}
.bjt-inline-term.sz:hover{background:#8b5cf6;color:#fff;}
.bjt-inline-term.saved{box-shadow:0 0 0 1.5px var(--gold);}
.bjt-svg-live svg{display:block;width:100%;height:auto;max-height:540px;border-radius:10px;background:#fff;user-select:none;}
.bjt-svg-live.zoom svg{max-height:84vh;max-width:94vw;box-shadow:0 20px 60px rgba(0,0,0,.6);}
.bjt-svg-hit{cursor:pointer;text-decoration:underline;text-decoration-style:dotted;}
.bjt-svg-hit.kt{text-decoration-color:#0284c7;}
.bjt-svg-hit.bp{text-decoration-color:#d97706;}
.bjt-svg-hit.sz{text-decoration-color:#7c3aed;}
.bjt-svg-hit:hover{fill:#db2777 !important;text-decoration-style:solid;}
.bjt-sc-item{border:1px solid var(--border-light);border-radius:10px;background:rgba(22,27,54,.75);margin-bottom:7px;overflow:hidden;}
.bjt-sc-item.clue{border-left:4px solid var(--green);}
.bjt-sc-item.trap{border-left:4px solid var(--orange);}
.bjt-sc-item.question{border-left:4px solid var(--cyan);}
.bjt-sc-trig{width:100%;background:none;border:none;color:#fff;padding:10px 12px;display:grid;grid-template-columns:46px 1fr auto;gap:8px;text-align:left;cursor:pointer;align-items:start;}
.bjt-sc-trig:hover{background:rgba(42,50,112,.45);}
.bjt-sc-det{padding:10px 14px 12px;border-top:1px solid var(--border);background:rgba(13,16,36,.7);}
.bjt-vpill{background:rgba(34,211,238,.14);border:1px solid rgba(34,211,238,.38);color:#fff;border-radius:999px;padding:4px 10px;font-size:12px;cursor:pointer;margin:3px 4px 3px 0;display:inline-flex;gap:5px;align-items:center;}
.bjt-vpill:hover{background:var(--cyan);color:#0d1024;}
.bjt-vgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px;}
.bjt-vchip{background:rgba(22,27,54,.85);border:1px solid var(--border-light);border-radius:10px;padding:10px 12px;color:#fff;text-align:left;cursor:pointer;width:100%;}
.bjt-vchip:hover{border-color:var(--pink);transform:translateY(-1px);}
.bjt-fc{background:linear-gradient(145deg,rgba(239,106,154,.14),rgba(139,92,246,.12)),rgba(22,27,54,.92);border:1.5px solid var(--border-light);border-radius:18px;padding:26px 20px;min-height:290px;display:flex;flex-direction:column;justify-content:space-between;cursor:pointer;text-align:center;}
.bjt-fc:hover{border-color:var(--pink);}
.bjt-modal-bg{position:fixed;inset:0;z-index:200;background:rgba(5,8,20,.78);backdrop-filter:blur(4px);display:flex;align-items:center;justify-content:center;padding:16px;}
.bjt-modal{background:var(--navy-2,#1f2650);border:1px solid var(--border-light);border-radius:16px;max-width:600px;width:100%;max-height:86vh;overflow-y:auto;padding:20px;color:#fff;}
.bjt-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
</style>`;

function renderLocked() {
  return `<div class="panel bjt-wrap">${CSS}
    <div style="text-align:center;padding:34px 16px;">
      <div style="font-size:46px;margin-bottom:10px;">🔒</div>
      <h2>Akses BJT Belum Dibuka</h2>
      <p style="color:var(--gray);max-width:460px;margin:8px auto 18px;">Program <b>BJT (Business Japanese Proficiency Test)</b> berisi 10 Paket Ujian (251 soal 読解 + 聴解・聴読解), 1.052 Flashcard, dan Silabus Keigo Bisnis. Hubungi guru/admin untuk membuka akses akunmu.</p>
      <button class="btn" onclick="route('pilih-level')">← Kembali ke Menu Utama</button>
    </div>
  </div>`;
}

function renderTopHeader() {
  const allQ = getAllQuestions();
  const done = Object.keys(ST.answers).filter(id => allQ.some(q => q.id === id)).length;
  const ok = Object.keys(ST.answers).filter(id => { const q = allQ.find(x => x.id === id); return q && ST.answers[id] === q.answer; }).length;
  const mast = Object.entries(DATA.srs).filter(([k, c]) => k.startsWith("bjt") && c && c.mastered).length;
  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
      <div>
        <div style="font-size:12px;color:var(--pink-light);font-weight:700;letter-spacing:.08em;">BJT · ビジネス日本語能力テスト</div>
        <h2 style="margin:2px 0;">💼 BJT Business Japanese Center</h2>
      </div>
      <div class="bjt-row">
        <span class="bjt-tag g">Dijawab: ${done}/${allQ.length} (${done ? Math.round(ok/done*100) : 0}%)</span>
        <span class="bjt-tag b">Flashcard Hafal: ${mast}/${DATA.flashcards.length + DATA.bunpou.length}</span>
        <button type="button" class="btn sm ghost" onclick="window.__bjtOpenSimpan()">⭐ Hafalan Soal (${kartuSimpanan().length})</button>
        <button class="btn sm ghost" onclick="route('pilih-level')">← Menu Utama</button>
      </div>
    </div>
    <div class="haf-chip-row">${[["j2", "J2 · dasar dulu"], ["j1", "J1 · susah"]].map(([v, l]) => `<button type="button" class="haf-chip ${ST.level === v ? "on" : ""}" onclick="window.__bjtLevel('${v}')">${l}</button>`).join("")}</div>
    <div class="bjt-tabs">
      <button class="${ST.tab === "materi" ? "on" : ""}" onclick="window.__bjtTab('materi')">📚 Materi</button>
      <button class="${ST.tab === "flashcard" ? "on" : ""}" onclick="window.__bjtTab('flashcard')">🃏 Hafalan</button>
      <button class="${ST.tab === "ujian" ? "on" : ""}" onclick="window.__bjtTab('ujian')">📝 Ujian</button>
      <button class="${ST.tab === "silabus" ? "on" : ""}" onclick="window.__bjtTab('silabus')">🗓️ Silabus</button>
    </div>
  `;
}

function renderUjianPicker() {
  const kartu = (m) => {
    const h = (ST.hasil[m.exam_id] || [])[0];
    const asli = getQuestionsForExam(m.exam_id).filter(q => lvSoal(q.id) === ST.level).length;
    return `<div class="bjt-card click" onclick="window.__bjtOpenExam('${m.exam_id}')">
      <div style="font-weight:700;font-size:15px;">${esc(m.title)}</div>
      <div style="font-size:13px;color:var(--gray);">${m.question_count} soal · ${m.recommended_minutes} menit${asli < m.question_count ? ` · ${m.question_count - asli} soal tambahan dari ${ST.level === "j2" ? "J1" : "J2"}` : ""}</div>
      <div style="font-size:12.5px;color:var(--gold);">${h ? `Nilai terakhir ${h.skor}%` : "Belum dikerjakan"}</div>
    </div>`;
  };
  const grup = (skill, judul) => `<h3 style="margin:16px 0 8px;">${judul}</h3><div class="bjt-grid">${DATA.manifest.filter(m => m.level === ST.level && m.skill === skill).map(kartu).join("")}</div>`;
  return `
    <div class="bjt-box" style="margin-top:0;">
      <h4>Susunan ujian BJT asli: 80 soal</h4>
      ${FORMAT.map(f => `<div style="font-size:14px;"><b>${f.nama} ${f.bagian.reduce((t, b) => t + b[2], 0)}</b> (±${f.menit} menit): ${f.bagian.map(([n, , j]) => `${n} ${j}`).join(" · ")}</div>`).join("")}
      <div style="font-size:12.5px;color:var(--gray);margin-top:6px;">BJT asli tidak dipisah per level; J2/J1 di sini hanya tingkatan belajar.</div>
    </div>
    ${grup("full", "🏯 Simulasi penuh")}${grup("listening", "🎧 聴解")}${grup("listening_reading", "📊 聴読解")}${grup("reading", "📖 読解")}`;
}

/* ===== Alur ujian ala JLPT: persiapan → ujian berwaktu → nilai → pembahasan ===== */
const SESI_KEY = () => `${LS_KEY()}:sesi`;
let _jam = null;
const bacaSesi = () => { try { return JSON.parse(localStorage.getItem(SESI_KEY()) || "null"); } catch (e) { return null; } };
const tulisSesi = (v) => { try { v ? localStorage.setItem(SESI_KEY(), JSON.stringify(v)) : localStorage.removeItem(SESI_KEY()); } catch (e) {} };
const sedangUjian = () => ST.tab === "ujian" && ST.examId && ST.view === "run" && ST.mode === "exam" && !ST.examSubmitted;
const PILIHAN_MENIT = [10, 20, 30, 45];

function renderSetup() {
  const meta = DATA.manifest.find(m => m.exam_id === ST.examId);
  const list = getQuestionsForExam(ST.examId);
  const def = meta.recommended_minutes || 20;
  const menit = [...new Set([...PILIHAN_MENIT, def])].sort((a, b) => a - b);
  const h0 = (ST.hasil[meta.exam_id] || [])[0];
  const isi = [...new Set(list.map(q => q.section_name))].map(n => `<li>${esc(n)} — ${list.filter(q => q.section_name === n).length} soal</li>`).join("");
  return `
    <div class="jx">
      <button type="button" class="btn sm ghost" onclick="window.__bjtCloseExam()">← Daftar paket</button>
      <h2>${esc(meta.title)}</h2>
      ${h0 ? `<div class="jx-box" style="margin-bottom:12px;border-color:var(--gold,#f5b942);"><h4>📌 Hasil ujian sebelumnya</h4>
        <div style="font-size:34px;font-weight:800;">${h0.skor}<small style="font-size:16px;">%</small> <span style="font-size:14px;color:var(--gray);">${h0.benar}/${h0.total} benar</span></div>
        <div class="jx-row wrap"><button type="button" class="btn gold" onclick="window.__bjtReview()">📖 Review hasil sebelumnya</button></div></div>` : ""}
      <div class="jx-setup">
        <div class="jx-box">
          <h4>Isi paket</h4>
          <ul class="jx-list">${isi}</ul>
          <div class="jx-muted">Total <b>${list.length}</b> soal · tiap soal pilih 1 dari 4</div>
        </div>
        <div class="jx-box">
          <h4>⏱ Pengaturan waktu</h4>
          <p class="jx-muted">Rekomendasi: <b>${def} menit</b>. Kamu boleh memilih sendiri.</p>
          <div class="jx-times" id="jx-times">
            ${menit.map(m => `<button type="button" class="jx-time ${m === def ? "on" : ""}" data-m="${m}" onclick="window.__bjtWaktu(${m})">${m} menit${m === def ? " ★" : ""}</button>`).join("")}
          </div>
          <ul class="jx-list small">
            <li>Timer tetap berjalan walau halaman di-refresh atau ditutup.</li>
            <li>Jawaban tersimpan otomatis di perangkat ini.</li>
            <li>Jika waktu habis, ujian dikumpulkan otomatis.</li>
            <li>Kunci, terjemahan, dan script baru tampil setelah dikumpulkan.</li>
          </ul>
          <button type="button" class="btn gold jx-start" onclick="window.__bjtMulai()">📝 ${h0 ? "Ujian asli lagi" : "Ujian asli"}</button>
          <button type="button" class="btn ghost" style="margin-top:8px;width:100%;" onclick="window.__bjtLatihan()">✏️ Latihan (jawaban & penjelasan langsung, kata bisa dipencet)</button>
        </div>
      </div>
    </div>`;
}

function renderHasil() {
  const meta = DATA.manifest.find(m => m.exam_id === ST.examId);
  const list = getQuestionsForExam(ST.examId);
  const h = (ST.hasil[meta.exam_id] || [])[0];
  if (!h) { ST.view = "setup"; return renderSetup(); }
  const warna = (p) => p >= 80 ? "var(--green)" : p >= 60 ? "var(--gold)" : "var(--red)";
  const kat = [...new Set(list.map(q => q.section_name))].map(n => {
    const qs = list.filter(q => q.section_name === n), ok = qs.filter(q => ST.answers[q.id] === q.answer).length;
    const pct = Math.round(ok / qs.length * 100);
    return `<div class="row"><span class="k">${esc(n)}</span><div class="jx-bar big"><i style="width:${pct}%; background:${warna(pct)}"></i></div><span class="v">${ok}/${qs.length} · ${pct}%</span></div>`;
  }).join("");
  return `
    <div class="jx jx-result">
      <div class="jx-res-head">
        <div class="skor" style="--c:${warna(h.skor)}"><b>${h.skor}</b><span>%</span><div class="jx-muted">${estLevel(h.skor)} · estimasi</div></div>
        <div class="meta">
          <div><span>Paket</span><b>${esc(meta.title)}</b></div>
          <div><span>Status</span><b>${h.habis ? "⏰ Waktu habis (otomatis)" : "✔ Selesai"}</b></div>
          <div><span>Benar / Salah / Kosong</span><b><i class="g">${h.benar}</i> / <i class="r">${h.salah}</i> / <i>${h.kosong}</i> dari ${h.total}</b></div>
          <div><span>Waktu dipilih</span><b>${h.menit} menit</b></div>
          <div><span>Waktu terpakai</span><b>${fmtSec(h.pakai)}</b></div>
          <div><span>Rata-rata per soal</span><b>${Math.round(h.pakai / h.total)} detik</b></div>
        </div>
      </div>
      <h3>Analisis per bagian</h3>
      <div class="jx-kat">${kat}</div>
      <div class="jx-muted">Persentase di atas bukan skor resmi BJT (0–800).</div>
      <h3>Selanjutnya?</h3>
      <div class="jx-row wrap">
        <button type="button" class="btn gold" onclick="window.__bjtReview()">📖 Lihat Pembahasan</button>
        <button type="button" class="btn ghost" onclick="window.__bjtOpenExam('${meta.exam_id}')">🔄 Ulangi ujian</button>
        <button type="button" class="btn ghost" onclick="window.__bjtCloseExam()">← Daftar paket</button>
      </div>
    </div>`;
}

function kumpulkan(habis) {
  const sesi = bacaSesi();
  if (!sesi) return;
  clearInterval(_jam); _jam = null;
  const list = getQuestionsForExam(sesi.examId);
  const benar = list.filter(q => ST.answers[q.id] === q.answer).length;
  const kosong = list.filter(q => ST.answers[q.id] === undefined).length;
  const h = { benar, kosong, salah: list.length - benar - kosong, total: list.length, skor: Math.round(benar / list.length * 100),
    menit: sesi.menit, pakai: Math.round((Math.min(Date.now(), sesi.endAt) - sesi.startAt) / 1000), habis: Boolean(habis), selesai: Date.now() };
  ST.hasil[sesi.examId] = [h, ...(ST.hasil[sesi.examId] || [])].slice(0, 10);
  tulisSesi(null);
  Object.assign(ST, { tab: "ujian", examId: sesi.examId, mode: "exam", examSubmitted: true, view: "result" });
  saveLocal(); redraw(); window.scrollTo(0, 0);
}

function detak() {
  clearInterval(_jam);
  const tick = () => {
    const sesi = bacaSesi();
    if (!sesi || !document.getElementById("bjt-root")) { clearInterval(_jam); _jam = null; return; }
    const sisa = Math.ceil((sesi.endAt - Date.now()) / 1000);
    if (sisa <= 0) return kumpulkan(true);
    const el = document.getElementById("bjt-sisa");
    if (el) { el.textContent = fmtSec(sisa); el.style.color = sisa <= 60 ? "var(--red)" : sisa <= 300 ? "var(--gold)" : ""; }
  };
  _jam = setInterval(tick, 1000);
  tick();
}

// Muat ulang halaman di tengah ujian: lanjutkan (atau kumpulkan kalau waktunya sudah habis).
function pulihkanSesi() {
  const sesi = bacaSesi();
  if (!sesi || !getQuestionsForExam(sesi.examId).length) return tulisSesi(null);
  Object.assign(ST, { tab: "ujian", examId: sesi.examId, mode: "exam", examSubmitted: false, view: "run", qIndex: 0, saring: "all" });
}

// Mesin klik sumizumi: semua Kotoba BJT (1.052) + Bunpou BJT (247) + Sumizumi JLPT N1-N5 (1.458 kata + 223 bunpou) + fallback kata Kanji/Katakana.
let _kamusAll = null;
const _segJa = (typeof Intl !== "undefined" && Intl.Segmenter) ? new Intl.Segmenter("ja", { granularity: "word" }) : null;
const _jpRe = /[\u3400-\u9fff\u30a0-\u30ff]/;
const _escJs = (s) => esc(String(s ?? "")).replace(/\\/g, "\\\\").replace(/'/g, "\\'");

function buildKamusAll() {
  if (_kamusAll) return _kamusAll;
  const m = new Map();
  // 1. BJT Bunpou (247)
  DATA.bunpou.forEach((b, idx) => {
    for (const seg of String(b.pola || "").split(/[／/・、\s]+/)) {
      const k = seg.replace(/[〜～（）()【】「」]/g, "").trim();
      if (k.length < 2) continue;
      if (k.length <= 2 && !_jpRe.test(k)) continue;
      if (!m.has(k)) m.set(k, { jenis: "bunpou", id: idx, key: `bjtbp:${b.pola}`, isBp: true });
    }
  });
  // 2. BJT Kotoba (1.052)
  for (const f of DATA.flashcards) {
    const k = String(f.front_jp || "").replace(/[〜～（）()]/g, "").trim();
    if (k.length < 2) continue;
    if (!_jpRe.test(k) && k.length < 3) continue;
    if (!m.has(k)) m.set(k, { jenis: "kata", id: f.id, key: f.id, isBp: false });
  }
  // 3. Sumizumi JLPT Bunpou (223)
  for (const b of (DATA.sumizumi?.bunpou || [])) {
    for (const k of (b.k || [])) {
      if (k.length < 2 || (k.length <= 2 && !_jpRe.test(k))) continue;
      if (!m.has(k)) m.set(k, { jenis: "szbp", id: b.p, key: `szb:${b.p}`, isBp: true });
    }
  }
  // 4. Sumizumi JLPT Kotoba (1.458)
  for (const x of (DATA.sumizumi?.kata || [])) {
    const k = String(x.w || "").trim();
    if (k.length >= 2 && !m.has(k)) m.set(k, { jenis: "szkata", id: k, key: `szk:${k}`, isBp: false });
  }
  _kamusAll = m;
  return m;
}

function tokenizeJp(teks, extraVocab = []) {
  const kamus = buildKamusAll();
  const extra = new Map();
  for (const v of (extraVocab || [])) {
    const w = String(v?.word || "").replace(/[〜～（）()]/g, "").split(/[／/・]/)[0].trim();
    if (w.length >= 2 && !kamus.has(w)) {
      const fc = findFc(v.fc_id || v.word);
      if (fc) extra.set(w, { jenis: "kata", id: fc.id, key: fc.id, isBp: false });
      else extra.set(w, { jenis: "szc", id: w, key: `szc:${w}`, isBp: false, hint: v.meaning_id || "", rd: v.reading || "" });
    }
  }
  const t = String(teks || "");
  const out = [];
  const pushUnmatched = (chunk) => {
    if (!chunk) return;
    if (!_jpRe.test(chunk)) { out.push({ text: chunk, hit: null }); return; }
    if (_segJa) {
      for (const seg of _segJa.segment(chunk)) {
        const w = seg.segment;
        if (seg.isWordLike && w.length >= 2 && _jpRe.test(w)) {
          out.push({ text: w, hit: { jenis: "szc", id: w, key: `szc:${w}`, isBp: false } });
        } else {
          out.push({ text: w, hit: null });
        }
      }
      return;
    }
    let last = 0;
    for (const m of chunk.matchAll(/[\u3400-\u9fff]{2,8}|[\u30a0-\u30ff]{2,10}/g)) {
      if (m.index > last) out.push({ text: chunk.slice(last, m.index), hit: null });
      out.push({ text: m[0], hit: { jenis: "szc", id: m[0], key: `szc:${m[0]}`, isBp: false } });
      last = m.index + m[0].length;
    }
    if (last < chunk.length) out.push({ text: chunk.slice(last), hit: null });
  };

  let buf = "";
  for (let i = 0; i < t.length;) {
    let hit = null, matchLen = 0;
    const maxN = Math.min(16, t.length - i);
    for (let n = maxN; n >= 2; n--) {
      const sub = t.slice(i, i + n);
      const h = kamus.get(sub) || extra.get(sub);
      if (h) { hit = h; matchLen = n; break; }
    }
    if (hit) {
      if (buf) { pushUnmatched(buf); buf = ""; }
      out.push({ text: t.slice(i, i + matchLen), hit });
      i += matchLen;
    } else {
      buf += t[i++];
    }
  }
  if (buf) pushUnmatched(buf);
  return out;
}

function klikKata(teks, extraVocab = []) {
  return tokenizeJp(teks, extraVocab).map(({ text, hit }) => {
    if (!hit) return esc(text);
    const saved = Boolean(ST.simpan[hit.key]);
    const cls = `bjt-inline-term${hit.isBp ? " bp" : ""}${hit.jenis === "szc" ? " sz" : ""}${saved ? " saved" : ""}`;
    const ttl = hit.isBp ? "Bunpou — klik untuk belajar & simpan" : "Kosakata — klik untuk belajar & simpan";
    return `<span role="button" tabindex="0" class="${cls}" title="${ttl}" onclick="event.stopPropagation();window.__bjtTap('${hit.jenis}','${_escJs(hit.id)}','${_escJs(hit.hint || "")}','${_escJs(hit.rd || "")}')">${esc(text)}</span>`;
  }).join("");
}

async function hydrateSvgContainer(container, url, extraVocab = [], isZoom = false) {
  if (!container || !url) return;
  try {
    let raw = DATA.svgCache[url];
    if (!raw) {
      const res = await fetch(url);
      if (!res.ok) return;
      raw = await res.text();
      DATA.svgCache[url] = raw;
    }
    if (!container.isConnected) return;
    let safeRaw = raw.replace(/<script[\s\S]*?<\/script>/gi, "");
    // Scope embedded <style> so SVG rules never leak to main document
    safeRaw = safeRaw.replace(/text\{/g, ".bjt-svg-live svg text{").replace(/\.m\{/g, ".bjt-svg-live svg .m{");
    if (isZoom) safeRaw = safeRaw.replace(/id="sh"/g, 'id="sh-z"').replace(/url\(#sh\)/g, "url(#sh-z)");
    const doc = new DOMParser().parseFromString(safeRaw, "image/svg+xml");
    const svg = doc.documentElement;
    if (!svg || svg.nodeName.toLowerCase() !== "svg") return;

    const SVG_NS = "http://www.w3.org/2000/svg";
    const processNode = (el) => {
      const children = Array.from(el.childNodes);
      for (const ch of children) {
        if (ch.nodeType === 3) {
          const val = ch.nodeValue || "";
          if (!_jpRe.test(val)) continue;
          const toks = tokenizeJp(val, extraVocab);
          if (!toks.some(x => x.hit)) continue;
          const frag = doc.createDocumentFragment();
          for (const { text, hit } of toks) {
            if (!hit) {
              frag.appendChild(doc.createTextNode(text));
            } else {
              const ts = doc.createElementNS(SVG_NS, "tspan");
              ts.setAttribute("class", `bjt-svg-hit ${hit.isBp ? "bp" : (hit.jenis === "szc" ? "sz" : "kt")}`);
              ts.setAttribute("data-j", hit.jenis);
              ts.setAttribute("data-id", String(hit.id));
              if (hit.hint) ts.setAttribute("data-hint", hit.hint);
              if (hit.rd) ts.setAttribute("data-rd", hit.rd);
              ts.textContent = text;
              frag.appendChild(ts);
            }
          }
          el.replaceChild(frag, ch);
        } else if (ch.nodeType === 1 && ch.tagName.toLowerCase() === "tspan") {
          processNode(ch);
        }
      }
    };
    svg.querySelectorAll("text").forEach(processNode);
    const imported = document.importNode(svg, true);
    imported.addEventListener("click", (e) => {
      const hit = e.target?.closest?.(".bjt-svg-hit");
      if (!hit) return;
      e.stopPropagation();
      window.__bjtTap(hit.dataset.j, hit.dataset.id, hit.dataset.hint || "", hit.dataset.rd || "");
    });
    container.innerHTML = "";
    container.appendChild(imported);
  } catch (e) {
    console.warn("bjt svg hydrate:", e);
  }
}

function ekstrakSumizumiSoal(q) {
  const kamus = buildKamusAll();
  const cleanNote = String(q.context_visual_note_id || "").replace(/\[(?:資料・図表|Skenario Visual)[^\]]*\]/g, "");
  const full = [
    q.question_prompt, q.passage, cleanNote, q.explanation_summary_id, q.official_note_jp,
    ...(q.options || []),
    ...(q.option_breakdown || []).flatMap(b => [b.text, b.reason_id]),
    ...(q.subtitles || []).flatMap(s => [s.jp, s.script_note_id])
  ].filter(Boolean).join("\n");
  const bpList = [], kataList = [], seen = new Set();
  const pushHit = (h) => {
    if (!h || seen.has(h.key)) return;
    seen.add(h.key);
    if (h.isBp) bpList.push(h);
    else kataList.push(h);
  };
  for (const v of (q.vocab_notes || [])) {
    const fc = findFc(v.fc_id || v.word);
    if (fc) pushHit({ jenis: "kata", id: fc.id, key: fc.id, isBp: false });
  }
  for (const s of (q.subtitles || [])) {
    for (const h of (s.vocab_hits || [])) {
      const fc = findFc(h.fc_id || h.word);
      if (fc) pushHit({ jenis: "kata", id: fc.id, key: fc.id, isBp: false });
    }
  }
  for (let i = 0; i < full.length;) {
    let hit = null, matchLen = 0;
    const maxN = Math.min(16, full.length - i);
    for (let n = maxN; n >= 2; n--) {
      const h = kamus.get(full.slice(i, i + n));
      if (h) { hit = h; matchLen = n; break; }
    }
    if (hit) { pushHit(hit); i += matchLen; } else i++;
  }
  return { bpList, kataList };
}

function infoItem(jenis, id) {
  if (jenis === "kata") {
    const x = DATA.fcById[id];
    if (!x) return null;
    return { jenis, id, key: x.id, badge: "BJT · KOTOBA", judul: x.front_jp, baca: x.reading !== x.front_jp ? (x.reading || "") : "", arti: x.back_id || "", mirip: x.mirip || "", penjelasan: "", rumus: "", contoh: x.example_jp || "", artiContoh: x.example_id || "", speak: x.reading || x.front_jp };
  }
  if (jenis === "bunpou") {
    const x = DATA.bunpou[Number(id)];
    if (!x) return null;
    return { jenis, id: Number(id), key: `bjtbp:${x.pola}`, badge: `BJT · BUNPOU${x.bagian ? " · " + x.bagian : ""}`, judul: x.pola, baca: "", arti: x.arti || "", mirip: x.mirip || "", penjelasan: x.penjelasan || "", rumus: x.rumus || "", contoh: x.contoh || "", artiContoh: x.arti_contoh || "", speak: x.contoh || x.pola };
  }
  if (jenis === "szkata") {
    const x = DATA.sumizumi?.kataByW?.[id];
    if (!x) return null;
    return { jenis, id, key: `szk:${x.w}`, badge: `SUMIZUMI · ${x.lv || "JP"} KOTOBA`, judul: x.w, baca: x.r !== x.w ? (x.r || "") : "", arti: x.a || "", mirip: x.m || "", kanji: x.kj || "", penjelasan: "", rumus: "", contoh: x.ex || "", artiContoh: x.exi || "", speak: x.r || x.w };
  }
  if (jenis === "szbp") {
    const x = DATA.sumizumi?.bpByP?.[id];
    if (!x) return null;
    return { jenis, id, key: `szb:${x.p}`, badge: `SUMIZUMI · ${x.lv || "JP"} BUNPOU`, judul: x.p, baca: "", arti: x.a || "", mirip: x.m || "", kanji: "", penjelasan: x.pen || "", rumus: x.ru || "", contoh: x.ex || "", artiContoh: x.exi || "", speak: x.ex || x.p };
  }
  if (jenis === "szc") {
    const saved = ST.simpan[`szc:${id}`];
    const obj = (saved && typeof saved === "object") ? saved : {};
    return { jenis, id, key: `szc:${id}`, badge: "SUMIZUMI · CATATAN KATA", judul: String(id), baca: obj.r || "", arti: obj.a || "", mirip: "", penjelasan: "", rumus: "", contoh: obj.ex || "", artiContoh: "", speak: String(id), custom: true };
  }
  return null;
}

function renderUjianRunner() {
  const meta = DATA.manifest.find(m => m.exam_id === ST.examId);
  const list = getQuestionsForExam(ST.examId);
  if (!meta || !list.length) { ST.examId = null; return renderUjianPicker(); }
  if (ST.qIndex >= list.length) ST.qIndex = 0;

  const q = list[ST.qIndex];
  const isListening = Boolean(q.audio_rel_path);
  const selected = ST.answers[q.id];
  const revealed = ST.mode === "exam" ? ST.examSubmitted : Boolean(ST.revealed[q.id]);
  const tertutup = ST.mode === "exam" && !ST.examSubmitted;
  const teksSoal = (t) => ST.mode === "study" || ST.examSubmitted ? klikKata(t, q.vocab_notes) : esc(t);
  const subMode = tertutup ? "hidden" : revealed && ST.subtitleMode === "hidden" ? "bilingual" : ST.subtitleMode;

  const doneCount = list.filter(x => ST.answers[x.id] !== undefined).length;
  const okCount = list.filter(x => ST.answers[x.id] === x.answer).length;
  const pctScore = list.length ? Math.round(okCount / list.length * 100) : 0;

  // Review ala JLPT/JFT: saring nomor soal setelah ujian dikumpulkan.
  const reviewing = ST.mode === "exam" && ST.examSubmitted;
  const cocok = (x) => {
    const a = ST.answers[x.id];
    if (ST.saring === "benar") return a === x.answer;
    if (ST.saring === "salah") return a !== undefined && a !== x.answer;
    if (ST.saring === "kosong") return a === undefined;
    if (ST.saring === "tandai") return Boolean(ST.bookmarks[x.id]);
    return true;
  };
  const tampil = list.map((x, i) => i).filter(i => !reviewing || cocok(list[i]));
  const sebelum = tampil.filter(i => i < ST.qIndex).pop();
  const sesudah = tampil.find(i => i > ST.qIndex);
  const chips = !reviewing ? "" : `<div class="bjt-row" style="margin-bottom:10px;">${[["all", "Semua"], ["benar", "Benar"], ["salah", "Salah"], ["kosong", "Tidak dijawab"], ["tandai", "🚩 Ditandai"]].map(([v, l]) => {
    const lama = ST.saring; ST.saring = v; const n = list.filter(cocok).length; ST.saring = lama;
    return `<button type="button" class="btn sm ${ST.saring === v ? "" : "ghost"}" onclick="window.__bjtSaring('${v}')">${l} (${n})</button>`;
  }).join("")}</div>`;

  // Media / Passage
  let mediaHtml = "";
  if (isListening) {
    const segs = q.subtitles || [];
    const audioSrc = r2AudioUrl(q.audio_rel_path);
    const subLinesHtml = subMode === "hidden"
      ? `<div style="text-align:center;padding:12px;font-size:13px;color:var(--gray);">${tertutup ? "Mode Ujian: script dibuka setelah ujian dikumpulkan." : "Subtitle disembunyikan. Klik <b>日本語</b> / <b>JP+ID</b> atau cek jawaban untuk membuka script."}</div>`
      : segs.map((s, i) => `
          <div class="bjt-sub-line" onclick="window.__bjtSubClick(${i}, ${s.start || 0}, ${s.end || 0})">
            <span style="font-size:11px;font-family:monospace;color:var(--gray);">${fmtSec(s.start)}</span>
            <div>
              <div style="font-size:14px;font-weight:600;">${tertutup ? esc(s.jp) : klikKata(s.jp, [...(q.vocab_notes || []), ...(s.vocab_hits || [])])}</div>
              ${subMode === "bilingual" && s.id ? `<div style="font-size:12px;color:var(--gray);">${tertutup ? esc(s.id) : klikKata(s.id, [...(q.vocab_notes || []), ...(s.vocab_hits || [])])}</div>` : ""}
            </div>
            <button type="button" class="btn sm ghost" onclick="event.stopPropagation();window.__bjtSpeak('${esc(s.jp).replace(/'/g, "\\'")}')">🔊</button>
          </div>
        `).join("");

    mediaHtml = `
      <div class="bjt-audio-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
          <span class="bjt-tag g">🎧 ${esc(q.track_id)} (R2 CDN)</span>
          ${tertutup ? "" : `<div class="bjt-row">
            <button type="button" class="btn sm ${subMode === "hidden" ? "" : "ghost"}" onclick="window.__bjtSubMode('hidden')">Sembunyikan</button>
            <button type="button" class="btn sm ${subMode === "jp" ? "" : "ghost"}" onclick="window.__bjtSubMode('jp')">日本語</button>
            <button type="button" class="btn sm ${subMode === "bilingual" ? "" : "ghost"}" onclick="window.__bjtSubMode('bilingual')">JP + ID</button>
          </div>`}
        </div>
        <audio id="bjt-audio" controls preload="metadata" src="${audioSrc}"></audio>
        <div class="bjt-row">
          <button type="button" class="btn sm ghost" onclick="window.__bjtRewind()">⏪ -5s</button>
          ${[0.8, 1.0, 1.2].map(r => `<button type="button" class="btn sm ghost" onclick="window.__bjtAudioRate(${r})">${r}x</button>`).join("")}
          ${tertutup ? "" : `<button type="button" class="btn sm" id="bjt-tts-btn" onclick="window.__bjtPlayTtsAll()">▶ Putar TTS Jepang (Sinkron Subtitle)</button>`}
        </div>
        <div class="bjt-sub-box">${subLinesHtml}</div>
      </div>
      ${q.visual_image ? `<div style="background:rgba(13,16,36,.65);border:1px solid var(--border-light);border-radius:14px;padding:12px;margin:12px 0;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;font-size:13px;font-weight:700;color:var(--gold);">
          <span>${q.category === "part1_sec1" ? "🖼️ Ilustrasi Situasi (情景描写)" : (q.id === "chokai-cd1-36" ? "📐 Gambar 図面・看板 (聴解)" : "🖼️ Lembar 資料・図表・チラシ (聴読解)")}${!tertutup && q.visual_image.endsWith(".svg") ? ` <span style="font-size:11.5px;color:var(--cyan);font-weight:600;">· ✨ Kata/bunpou di gambar bisa diklik langsung!</span>` : ""}</span>
          <button type="button" class="btn sm ghost" onclick="window.__bjtZoomImg('./${esc(q.visual_image)}?v=20261227n')">🔍 Perbesar</button>
        </div>
        ${!tertutup && q.visual_image.endsWith(".svg")
          ? `<div id="bjt-svg-live" class="bjt-svg-live" data-src="./${esc(q.visual_image)}?v=20261227n"><img src="./${esc(q.visual_image)}?v=20261227n" alt="Visual ${esc(q.track_id)}" style="display:block;width:100%;max-height:500px;object-fit:contain;border-radius:10px;background:#fff;" /></div>`
          : `<img src="./${esc(q.visual_image)}?v=20261227n" onclick="window.__bjtZoomImg('./${esc(q.visual_image)}?v=20261227n')" alt="Visual ${esc(q.track_id)}" style="display:block;width:100%;max-height:500px;object-fit:contain;border-radius:10px;background:#fff;cursor:zoom-in;" />`}
      </div>` : (q.context_visual_note_id ? `<div class="bjt-passage"><b style="color:var(--gold);">📋 Lembar Soal / 資料:</b>\n${teksSoal(q.context_visual_note_id)}</div>` : "")}
    `;
  } else {
    mediaHtml = `
      <div style="display:flex;justify-content:flex-end;margin-top:8px;">
        <button type="button" class="btn sm ghost" onclick="window.__bjtSpeak('${esc((q.passage || "").replace(/＿+/g, "、なに、").replace(/\n/g, " ")).replace(/'/g, "\\'")}')">🔊 Bacakan Teks (TTS Jepang)</button>
      </div>
      <div class="bjt-passage">${teksSoal(q.passage)}</div>
    `;
  }

  // Options: di 聴解 Part 1 (Sec 1 情景描写, Sec 2 会話応答/Respon, Sec 3 総合聴解) semua opsi 1-4 dibacakan di audio,
  // jadi sebelum dijawab/dibuka pembahasan hanya tampil tombol 1 2 3 4 tanpa teks (persis format BJT asli).
  // Setelah dijawab/pembahasan dibuka, teks penuh opsi tampil & semua kotoba/bunpou bisa diklik.
  const audioOnlyOpts = !revealed && /^part1_sec[123]$/.test(q.category || "");
  const optsHtml = audioOnlyOpts
    ? `<div style="font-size:12.5px;color:var(--gray);margin-bottom:8px;">🎧 Pilihan <b>1–4</b> dibacakan langsung di audio — pilih nomor jawabanmu di bawah (teks &amp; pembahasan muncul setelah menjawab).</div>
       <div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;">
         ${(q.options || []).map((_, idx) => {
           const n = idx + 1;
           const cls = `bjt-opt${selected === n ? " sel" : ""}`;
           return `<button type="button" class="${cls}" style="justify-content:center;align-items:center;padding:16px 8px;margin-bottom:0;" onclick="window.__bjtPick(${n})"><span class="bjt-optn" style="min-width:34px;height:34px;font-size:16px;">${n}</span></button>`;
         }).join("")}
       </div>`
    : (q.options || []).map((opt, idx) => {
        const n = idx + 1;
        let cls = "bjt-opt";
        if (revealed) {
          if (n === q.answer) cls += " ok";
          else if (selected === n) cls += " ng";
        } else if (selected === n) cls += " sel";
        return `<button type="button" class="${cls}" onclick="window.__bjtPick(${n})"><span class="bjt-optn">${n}</span><span>${tertutup ? esc(opt) : klikKata(opt, q.vocab_notes)}</span></button>`;
      }).join("");

  // Revealed Pembahasan + Clickable Script Breakdown + Enter Pembelajaran
  let explainHtml = "";
  if (revealed) {
    const isOk = selected === q.answer;
    const bannerStyle = selected === undefined
      ? "background:rgba(34,211,238,.14);border:1px solid var(--cyan);color:#67e8f9;"
      : (isOk ? "background:rgba(16,185,129,.18);border:1px solid var(--green);color:#6ee7b7;"
              : "background:rgba(239,68,68,.18);border:1px solid var(--red);color:#fca5a5;");
    const bannerTxt = selected === undefined
      ? `🔑 Kunci Jawaban: Opsi ${q.answer}`
      : (isOk ? `✅ BENAR! Jawaban kamu (${selected}) tepat.` : `❌ SALAH. Jawaban kamu (${selected}), kunci benar: Opsi ${q.answer}.`);

    const scriptAccordion = isListening && (q.subtitles || []).length ? `
      <div class="bjt-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
          <h4 style="margin:0;">🎙️ Bedah Script Audio Whisper (Klik Tiap Baris untuk Pembahasan &amp; Pembelajaran)</h4>
          <div class="bjt-row">
            <button type="button" class="btn sm ghost" onclick="window.__bjtToggleAllScript(true)">Buka Semua</button>
            <button type="button" class="btn sm ghost" onclick="window.__bjtToggleAllScript(false)">Tutup Semua</button>
          </div>
        </div>
        ${q.subtitles.map((s, i) => {
          const k = `${q.id}#${i}`;
          const open = Boolean(ST.openScript[k]);
          return `
            <div class="bjt-sc-item ${esc(s.role || "")}" id="bjt-sc-${i}">
              <button type="button" class="bjt-sc-trig" onclick="window.__bjtToggleScript(${i})">
                <span style="font-size:11px;font-family:monospace;color:var(--gray);">${fmtSec(s.start)}</span>
                <div>
                  <span class="bjt-tag ${s.role === "clue" ? "g" : (s.role === "trap" ? "w" : "b")}">${esc(s.role_label_id || "💬 Script")}</span>
                  <div style="font-weight:700;font-size:14.5px;margin-top:4px;">${klikKata(s.jp, [...(q.vocab_notes || []), ...(s.vocab_hits || [])])}</div>
                  ${s.id ? `<div style="font-size:12.5px;color:var(--gray);margin-top:2px;">${klikKata(s.id, [...(q.vocab_notes || []), ...(s.vocab_hits || [])])}</div>` : ""}
                </div>
                <span style="font-size:12px;color:var(--gold);font-weight:700;">${open ? "▲ Tutup" : "▼ Bedah"}</span>
              </button>
              ${open ? `
                <div class="bjt-sc-det">
                  <div style="font-size:13.5px;margin-bottom:8px;"><b style="color:var(--cyan);">🔍 Pembahasan Baris:</b> ${klikKata(s.script_note_id || "", [...(q.vocab_notes || []), ...(s.vocab_hits || [])])}</div>
                  <div class="bjt-row" style="margin-bottom:8px;">
                    <button type="button" class="btn sm" onclick="window.__bjtPlayClip(${s.start || 0}, ${s.end || 0})">▶ Putar Klip MP3 (${fmtSec(s.start)}–${fmtSec(s.end)})</button>
                    <button type="button" class="btn sm ghost" onclick="window.__bjtSpeak('${esc(s.jp).replace(/'/g, "\\'")}')">🗣️ Putar TTS Baris Ini</button>
                  </div>
                  ${(s.vocab_hits || []).length ? `
                    <div style="font-size:11.5px;color:var(--gray);margin-bottom:4px;font-weight:700;">📚 KLIK KOSAKATA DI BARIS INI → MASUK PEMBELAJARAN:</div>
                    <div>${s.vocab_hits.map(h => `<button type="button" class="bjt-vpill" onclick="window.__bjtModal('${esc(h.word).replace(/'/g, "\\'")}','${esc(h.fc_id || "")}')"><b>${esc(h.word)}</b><span>(${esc(h.meaning_id)})</span><span>→</span></button>`).join("")}</div>
                  ` : ""}
                </div>
              ` : ""}
            </div>
          `;
        }).join("")}
      </div>
    ` : "";

    const breakdownHtml = (q.option_breakdown || []).map(b => `
      <div style="padding:10px 12px;border-radius:10px;border:1px solid ${b.is_correct ? "var(--green)" : "var(--border-light)"};background:${b.is_correct ? "rgba(16,185,129,.12)" : "rgba(22,27,54,.7)"};margin-bottom:8px;">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px;">
          <span class="bjt-tag ${b.is_correct ? "g" : "r"}">${b.is_correct ? "✓ BENAR" : "✗ SALAH"} · Opsi ${b.option}</span>
          <b>${klikKata(b.text, q.vocab_notes)}</b>
        </div>
        <div style="font-size:13.5px;">${klikKata(b.reason_id, q.vocab_notes)}</div>
        <div class="bjt-row" style="margin-top:8px;">
          <button type="button" class="btn sm ghost" onclick="window.__bjtSpeak('${esc(b.text).replace(/'/g, "\\'")}')">🔊 Dengar Opsi (TTS)</button>
          <button type="button" class="btn sm ghost" onclick="window.__bjtLearnOpt('${esc(b.text).replace(/'/g, "\\'")}')">📚 Pelajari Opsi Ini →</button>
        </div>
      </div>
    `).join("");

    const { bpList, kataList } = ekstrakSumizumiSoal(q);
    const renderChipList = (items) => items.map(h => {
      const it = infoItem(h.jenis, h.id);
      if (!it) return "";
      const saved = Boolean(ST.simpan[it.key]);
      return `
        <div class="bjt-vchip" style="display:flex;flex-direction:column;justify-content:space-between;gap:6px;${saved ? "border-color:var(--gold);" : ""}" onclick="window.__bjtTap('${it.jenis}','${_escJs(it.id)}')">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">
              <span class="bjt-tag ${h.isBp ? "w" : "b"}" style="font-size:10px;">${esc(it.badge)}</span>
              <button type="button" class="btn sm ${saved ? "gold" : "ghost"}" style="padding:2px 8px;font-size:11px;min-height:24px;" onclick="event.stopPropagation();window.__bjtToggleSimpanKey('${_escJs(it.key)}')" title="Simpan ke Hafalan Khusus Soal (terpisah dari hafalan utama)">${saved ? "★ Tersimpan" : "☆ Simpan"}</button>
            </div>
            <div style="margin-top:4px;"><b>${esc(it.judul)}</b> <span style="font-size:12px;color:var(--cyan);">${esc(it.baca)}</span></div>
            <div style="font-size:12.5px;color:var(--gray);margin-top:2px;">${esc(it.arti)}</div>
            ${it.mirip ? `<div style="font-size:12px;color:var(--gold);margin-top:3px;font-weight:700;">💡 ${esc(it.mirip)}</div>` : (it.kanji ? `<div style="font-size:11.5px;color:#94a3b8;margin-top:3px;">🈷️ ${esc(it.kanji)}</div>` : "")}
          </div>
        </div>
      `;
    }).join("");

    const sumizumiPanel = (bpList.length || kataList.length) ? `
      <div class="bjt-box">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <h4 style="margin:0;">🔎 Semua Kotoba &amp; Bunpou Sumizumi di Soal Ini (${bpList.length} Bunpou · ${kataList.length} Kotoba)</h4>
          <div class="bjt-row">
            <button type="button" class="btn sm gold" onclick="window.__bjtSimpanSemuaSoal()">⭐ Simpan Semua ke Hafalan Khusus</button>
            <button type="button" class="btn sm ghost" onclick="window.__bjtOpenSimpan()">🃏 Buka Hafalan Khusus (${kartuSimpanan().length})</button>
          </div>
        </div>
        <div style="font-size:12px;color:var(--gray);margin-bottom:10px;">Klik kartu mana saja untuk lihat detail &amp; TTS, atau tekan <b>☆ Simpan</b> untuk masuk ke <b>Hafalan Khusus Soal</b> (terpisah dari hafalan utama).</div>
        ${bpList.length ? `<div style="font-size:12px;font-weight:800;color:var(--gold);margin:6px 0;">📘 BUNPOU &amp; POLA (${bpList.length})</div><div class="bjt-vgrid" style="margin-bottom:10px;">${renderChipList(bpList)}</div>` : ""}
        ${kataList.length ? `<div style="font-size:12px;font-weight:800;color:var(--cyan);margin:6px 0;">📖 KOTOBA &amp; KOSAKATA SUMIZUMI (${kataList.length})</div><div class="bjt-vgrid">${renderChipList(kataList)}</div>` : ""}
      </div>
    ` : "";

    explainHtml = `
      <div style="margin-top:16px;">
        <div style="padding:12px 16px;border-radius:12px;font-weight:700;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;${bannerStyle}">
          <span>${bannerTxt}</span>
          <span>正答: [${q.answer}] ${klikKata((q.options || [])[q.answer - 1] || "", q.vocab_notes)}</span>
        </div>

        <div class="bjt-box">
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
            <h4 style="margin:0;">💡 Pembahasan Detail (Klik kata <span style="color:#67e8f9;">biru=kotoba</span> / <span style="color:#fcd34d;">emas=bunpou</span> untuk belajar &amp; simpan)</h4>
            <button type="button" class="btn sm gold" onclick="window.__bjtOpenSimpan()">⭐ Hafalan Khusus Soal (${kartuSimpanan().length})</button>
          </div>
          <div style="font-size:14.5px;line-height:1.7;">${klikKata(q.explanation_summary_id, q.vocab_notes)}</div>
        </div>

        ${scriptAccordion}

        ${q.translation_id ? `<div class="bjt-box"><h4>🌐 Terjemahan / Ringkasan</h4><div style="font-size:14px;white-space:pre-wrap;">${klikKata(q.translation_id, q.vocab_notes)}</div></div>` : ""}

        <div class="bjt-box">
          <h4>🔍 Bedah Semua 4 Opsi</h4>
          ${breakdownHtml}
        </div>

        ${q.official_note_jp ? `<div class="bjt-box"><h4>📖 Catatan Resmi Buku (解法)</h4><div style="font-size:14px;line-height:1.7;">${klikKata(q.official_note_jp, q.vocab_notes)}</div></div>` : ""}

        ${sumizumiPanel}
      </div>
    `;
  }

  return `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
      <button type="button" class="btn sm ghost" onclick="window.__bjtCloseExam()">← ${ST.mode === "exam" && !ST.examSubmitted ? "Batalkan ujian" : "Daftar paket"}</button>
      <div style="font-weight:700;font-size:14px;">${esc(meta.title)}</div>
    </div>

    ${ST.mode === "exam" ? `
      <div class="bjt-box" style="margin-top:0;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;${ST.examSubmitted ? "" : "position:sticky;top:0;z-index:5;background:#141838;"}">
        ${ST.examSubmitted
          ? `<b>Pembahasan · ${okCount}/${list.length} benar</b><button type="button" class="btn sm ghost" onclick="window.__bjtKeHasil()">← Lihat nilai</button>`
          : `<div>Sisa <b id="bjt-sisa" style="font-size:24px;">--:--</b></div><div id="bjt-terjawab">Dijawab <b>${doneCount}</b>/${list.length}</div><button type="button" class="btn sm gold" onclick="window.__bjtSubmitExam()">📤 Kumpulkan Ujian</button>`}
      </div>
    ` : ""}

    ${chips}
    <div class="bjt-qgrid">
      ${list.map((item, i) => {
        if (!tampil.includes(i)) return "";
        const a = ST.answers[item.id];
        const r = ST.mode === "exam" ? ST.examSubmitted : Boolean(ST.revealed[item.id]);
        let cls = "bjt-qnum";
        if (i === ST.qIndex) cls += " cur";
        if (a !== undefined) cls += r ? (a === item.answer ? " ok" : " ng") : " ans";
        return `<button type="button" class="${cls}" onclick="window.__bjtJumpIdx(${i})">${i + 1}</button>`;
      }).join("")}
    </div>

    <div class="bjt-card" style="padding:18px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div class="bjt-row">
          <span class="bjt-tag">${esc(q.section_name || "")}</span>
          <span class="bjt-tag b">${esc(q.id)}</span>
        </div>
        <div class="bjt-row">
          <button type="button" class="btn sm ${ST.bookmarks[q.id] ? "" : "ghost"}" onclick="window.__bjtTandai('${q.id}')">🚩 ${ST.bookmarks[q.id] ? "Ditandai" : "Tandai"}</button>
          <span style="font-size:13px;color:var(--gray);">Soal ${ST.qIndex + 1} / ${list.length}</span>
        </div>
      </div>
      <div style="font-size:16px;font-weight:700;margin-top:4px;">${teksSoal(q.question_prompt)}</div>
      ${mediaHtml}
      <div style="margin-top:10px;">${optsHtml}</div>
      <div class="bjt-row" style="margin-top:6px;">
        ${ST.mode === "study" && !revealed ? `<button type="button" class="btn" onclick="window.__bjtCheck()">Cek Kunci Jawaban, Pembahasan &amp; Bedah Script</button>` : ""}
        ${ST.mode === "study" && revealed ? `<button type="button" class="btn ghost" onclick="window.__bjtHide()">Coba Ulang Soal Ini</button>` : ""}
      </div>
      ${explainHtml}
    </div>

    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;">
      <button type="button" class="btn ghost" ${sebelum === undefined ? "disabled" : ""} onclick="window.__bjtJumpIdx(${sebelum})">← Sebelumnya</button>
      <button type="button" class="btn" ${sesudah === undefined ? "disabled" : ""} onclick="window.__bjtJumpIdx(${sesudah})">Berikutnya →</button>
    </div>
  `;
}

const KELAS = [["all", "Semua"], ["kk", "KK · Kata kerja"], ["ks", "KS · Kata sifat"], ["kb", "KB · Kata benda"], ["kt", "Kata keterangan"], ["ug", "Ungkapan & pola"]];
const STATUS = [["all", "Semua"], ["new", "Baru"], ["due", "Due hari ini"], ["notmastered", "Belum mastered"], ["mastered", "Sudah mastered"]];
const PER_KELOMPOK = 50;

// Kartu untuk mesin hafalan situs (flashcard, pasangkan, pilihan ganda — progres FSRS "ssw-bjt").
function kartuKata(fc, i) {
  const k = (KELAS.find(x => x[0] === DATA.kelas[fc.id]) || ["", "Kosakata"])[1].split(" · ")[0];
  return { tipe: "ssw", no: i + 1, idx: i, skey: `bjt:${fc.id}`, badge: `BJT · ${k.toUpperCase()}`, front: fc.front_jp, reading: fc.reading || "", back: [fc.back_id, fc.mirip].filter(Boolean).join(" · "), fungsi: fc.example_jp ? `${fc.example_jp}${fc.example_id ? ` — ${fc.example_id}` : ""}` : "" };
}
function kartuBunpou(b, i) {
  return { tipe: "ssw", no: i + 1, idx: i, skey: `bjtbp:${b.pola}`, badge: "BJT · BUNPOU", front: b.pola, reading: "", back: [b.arti, b.mirip].filter(Boolean).join(" · "), fungsi: [b.penjelasan, b.contoh && `${b.contoh} — ${b.arti_contoh || ""}`].filter(Boolean).join(" ") };
}
function kartuSimpanan() {
  const out = [];
  let idx = 0;
  for (const [k, val] of Object.entries(ST.simpan || {})) {
    if (!val) continue;
    let it = null;
    if (k.startsWith("bjtbp:")) {
      const pola = k.slice(6);
      const bi = DATA.bunpou.findIndex(b => b.pola === pola);
      if (bi >= 0) it = infoItem("bunpou", bi);
    } else if (k.startsWith("szk:")) {
      it = infoItem("szkata", k.slice(4));
    } else if (k.startsWith("szb:")) {
      it = infoItem("szbp", k.slice(4));
    } else if (k.startsWith("szc:")) {
      it = infoItem("szc", k.slice(4));
    } else if (DATA.fcById[k]) {
      it = infoItem("kata", k);
    }
    if (!it) continue;
    out.push({
      tipe: "ssw",
      no: idx + 1,
      idx: idx++,
      _simpanKey: k,
      skey: `bjtsimpan:${k}`, // TERPISAH dari progres hafalan utama (bjt:* / JLPT / SSW)
      badge: `KHUSUS SOAL · ${it.badge}`,
      front: it.judul,
      reading: it.baca || "",
      back: [it.arti || "(belum ada arti — klik edit di modal)", it.mirip].filter(Boolean).join(" · "),
      fungsi: [it.penjelasan, it.rumus && `📐 ${it.rumus}`, it.contoh && `${it.contoh}${it.artiContoh ? ` — ${it.artiContoh}` : ""}`].filter(Boolean).join(" ")
    });
  }
  return out;
}
async function hafalkan(items, mode) {
  window.__sswSlug = () => "bjt";
  await window.sswHafalStart({ items, mode, back: "bjt-flashcard", sudahPilih: true });   // urutan & jumlah: pilihan hafPrefHtml()
}

// Daftar kartu menurut pilihan di menu: materi → jenis kata → nomor (per 50) → status FSRS.
function pilihanKartu() {
  let dasar;
  if (ST.fcDeckIds) dasar = ST.fcDeckIds.map(id => DATA.fcById[id]).filter(Boolean).map(kartuKata);
  else if (ST.materi === "bunpou") dasar = bunpouLevel().map(i => kartuBunpou(DATA.bunpou[i], i));
  else if (ST.materi === "simpan") dasar = kartuSimpanan();
  else {
    dasar = kataLevel().filter(f => ST.kelas === "all" || DATA.kelas[f.id] === ST.kelas).map(kartuKata);
    if (ST.materi === "semua" && ST.kelas === "all") dasar = dasar.concat(bunpouLevel().map(i => kartuBunpou(DATA.bunpou[i], i)));
  }
  if (ST.nomor * PER_KELOMPOK >= dasar.length) ST.nomor = -1;
  const rentang = ST.nomor < 0 ? dasar : dasar.slice(ST.nomor * PER_KELOMPOK, (ST.nomor + 1) * PER_KELOMPOK);
  const now = Date.now();
  const pool = rentang.filter(k => {
    const c = DATA.srs[k.skey];
    if (ST.status === "new") return !c;
    if (ST.status === "due") return c && c.due <= now;
    if (ST.status === "notmastered") return !c || !c.mastered;
    if (ST.status === "mastered") return Boolean(c && c.mastered);
    return true;
  });
  return { dasar, pool };
}

function renderFlashcardTab() {
  const { dasar, pool } = pilihanKartu();
  const chip = (f, v, l) => `<button type="button" class="haf-chip ${ST[f] === v ? "on" : ""}" onclick="window.__bjtPilih('${f}',${typeof v === "number" ? v : `'${v}'`})">${l}</button>`;
  const baris = (judul, isi) => `<h3 style="margin:16px 0 8px;">${judul}</h3><div class="haf-chip-row">${isi}</div>`;
  const nomor = Array.from({ length: Math.ceil(dasar.length / PER_KELOMPOK) }, (_, i) => chip("nomor", i, `${i * PER_KELOMPOK + 1}–${Math.min((i + 1) * PER_KELOMPOK, dasar.length)}`)).join("");
  const adaKelas = !ST.fcDeckIds && (ST.materi === "semua" || ST.materi === "kosakata");
  const mulai = (mode, label, cls) => `<button type="button" class="btn ${cls}" ${pool.length < (mode === "flashcard" ? 1 : 2) ? "disabled" : ""} onclick="window.__bjtHafal('${mode}')">${label}</button>`;
  const simpanList = ST.materi === "simpan" && !ST.fcDeckIds ? `
    <div style="margin-top:12px;padding:12px;border-radius:10px;background:rgba(245,158,11,.12);border:1px solid rgba(245,158,11,.4);">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <div><b>⭐ Hafalan Khusus dari Soal (Terpisah dari Hafalan Utama)</b><div style="font-size:12.5px;color:var(--gray);">Semua kotoba, bunpou, &amp; kosakata sumizumi yang kamu simpan dari soal/pembahasan hanya masuk ke sini — tidak mencampuri hafalan utama.</div></div>
        ${dasar.length ? `<button type="button" class="btn sm ghost" onclick="window.__bjtClearSimpan()">🗑 Kosongkan Semua</button>` : ""}
      </div>
      ${dasar.length ? `<div class="bjt-vgrid" style="margin-top:10px;max-height:260px;overflow-y:auto;">${dasar.map(k => `
        <div class="bjt-vchip" style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
          <div style="min-width:0;">
            <div style="font-size:10px;color:var(--gold);font-weight:700;">${esc(k.badge)}</div>
            <div><b>${esc(k.front)}</b> <span style="font-size:11.5px;color:var(--cyan);">${esc(k.reading)}</span></div>
            <div style="font-size:12px;color:var(--gray);">${esc(k.back)}</div>
          </div>
          <button type="button" class="btn sm ghost" style="padding:2px 7px;min-height:24px;font-size:11px;" onclick="window.__bjtToggleSimpanKey('${_escJs(k._simpanKey)}')" title="Hapus dari hafalan khusus">✕</button>
        </div>
      `).join("")}</div>` : `<div style="margin-top:8px;font-size:13px;color:var(--gray);">Belum ada kata/bunpou tersimpan. Klik kata atau bunpou di soal/pembahasan lalu tekan <b>⭐ Simpan ke Hafalan Khusus Soal</b>.</div>`}
    </div>
  ` : "";
  return `
    <div class="bjt-box" style="margin-top:0;">
      ${ST.fcDeckIds ? `<h3 style="margin:0;">${esc(ST.fcDeckTitle)}</h3>
        <div class="bjt-row" style="margin-top:8px;">
          ${ST.fcSource ? `<button type="button" class="btn sm" onclick="window.__bjtBackToQ()">← Kembali ke Soal</button>` : ""}
          <button type="button" class="btn sm ghost" onclick="window.__bjtResetDeck()">Semua kartu</button>
        </div>` : baris("1. Materi", chip("materi", "semua", "✨ Semua") + chip("materi", "kosakata", "📖 Kosakata") + chip("materi", "bunpou", "📘 Bunpou") + chip("materi", "simpan", `⭐ Khusus Soal (${kartuSimpanan().length})`))}
      ${simpanList}
      ${adaKelas ? baris("2. Jenis kata", KELAS.map(([v, l]) => chip("kelas", v, l)).join("")) : ""}
      ${baris("3. Nomor", chip("nomor", -1, "Semua") + nomor)}
      ${baris("4. Status hafalan", STATUS.map(([v, l]) => chip("status", v, l)).join(""))}
      ${window.hafPrefHtml()}
      <h3 style="margin:16px 0 8px;">Mulai · ${pool.length} kartu cocok</h3>
      <div class="bjt-row">${mulai("flashcard", "▶ Flashcard", "gold")}${mulai("matching", "Pasangkan", "ghost")}${mulai("multiple", "Pilihan ganda", "ghost")}</div>
    </div>`;
}

/* ===== Materi: kosakata & bunpou, bisa dipencet dan digeser ===== */
const PER_HARI = 30;   // lama silabus (hari)
const chipM = (aktif, klik, label) => `<button type="button" class="haf-chip ${aktif ? "on" : ""}" onclick="${klik}">${label}</button>`;
function barisMateri(jenis, ids) {
  return `<div class="bjt-vgrid">${ids.map((id, n) => {
    const x = jenis === "kata" ? DATA.fcById[id] : DATA.bunpou[id];
    const judul = jenis === "kata" ? x.front_jp : x.pola;
    const baca = jenis === "kata" && x.reading !== x.front_jp ? x.reading : "";
    return `<button type="button" class="bjt-vchip" onclick="window.__bjtBuka('${jenis}',${n},this)" data-ids='${jenis === "kata" ? ids.join(",") : ids.join(",")}'>
      <div><b style="font-size:17px;">${esc(judul)}</b> <span style="font-size:12px;color:var(--cyan);">${esc(baca || "")}</span></div>
      <div style="font-size:13px;margin-top:3px;">${esc(jenis === "kata" ? x.back_id : x.arti)}</div>
      ${x.mirip ? `<div style="font-size:12.5px;color:var(--gold);margin-top:3px;">${esc(x.mirip)}</div>` : ""}
    </button>`;
  }).join("")}</div>`;
}

function renderMateriTab() {
  const kata = ST.mJenis === "kosakata";
  const cari = ST.mCari.trim().toLowerCase();
  const cocok = (x) => !cari || [x.front_jp, x.pola, x.reading, x.back_id, x.arti, x.mirip].join(" ").toLowerCase().includes(cari);
  const bagian = [...new Set(DATA.bunpou.map(b => b.bagian).filter(Boolean))];
  if (!kata && ST.mKelas !== "all" && !bagian.includes(ST.mKelas)) ST.mKelas = "all";
  const semua = kata
    ? kataLevel().filter(f => (ST.mKelas === "all" || DATA.kelas[f.id] === ST.mKelas) && cocok(f)).map(f => f.id)
    : bunpouLevel().filter(i => (ST.mKelas === "all" || DATA.bunpou[i].bagian === ST.mKelas) && cocok(DATA.bunpou[i]));
  const blok = Math.ceil(semua.length / PER_KELOMPOK);
  if (ST.mBlok >= blok) ST.mBlok = 0;
  const ids = semua.slice(ST.mBlok * PER_KELOMPOK, (ST.mBlok + 1) * PER_KELOMPOK);
  const saring = kata ? KELAS : [["all", "Semua"], ...bagian.map(b => [b, b])];
  return `
    <div class="haf-chip-row">${chipM(kata, "window.__bjtMateri('mJenis','kosakata')", `📖 Kosakata (${kataLevel().length})`)}${chipM(!kata, "window.__bjtMateri('mJenis','bunpou')", `📘 Bunpou (${bunpouLevel().length})`)}</div>
    <div class="haf-chip-row" style="margin-top:8px;">${saring.map(([v, l]) => chipM(ST.mKelas === v, `window.__bjtMateri('mKelas','${v}')`, esc(l))).join("")}</div>
    <input type="search" value="${esc(ST.mCari)}" placeholder="Cari kata / pola / arti, lalu Enter" onchange="window.__bjtMateri('mCari',this.value)" style="width:100%;box-sizing:border-box;margin:10px 0;min-height:40px;padding:6px 12px;border-radius:10px;background:rgba(13,16,36,.7);color:#fff;border:1px solid var(--border-light);"/>
    <div class="haf-chip-row" style="margin-bottom:10px;">${Array.from({ length: blok }, (_, i) => chipM(ST.mBlok === i, `window.__bjtMateri('mBlok',${i})`, `${i * PER_KELOMPOK + 1}–${Math.min((i + 1) * PER_KELOMPOK, semua.length)}`)).join("")}</div>
    <div class="bjt-row" style="margin-bottom:10px;"><button type="button" class="btn gold" ${ids.length ? "" : "disabled"} onclick="window.__bjtFlashDaftar('${ST.mJenis === "kosakata" ? "kata" : "bunpou"}','${ids.join(",")}')">▶ Flashcard ${ids.length} ini</button></div>
    ${ids.length ? barisMateri(kata ? "kata" : "bunpou", ids) : `<div class="bjt-card">Tidak ada yang cocok.</div>`}`;
}

const kartuDari = (jenis, ids) => jenis === "kata"
  ? ids.map((id, i) => kartuKata(DATA.fcById[id], i))
  : ids.map((id) => kartuBunpou(DATA.bunpou[id], Number(id)));

function bukaMateri(jenis, urut, pos, hintArti = "", hintRd = "") {
  const it = infoItem(jenis, urut[pos]);
  if (!it) return;
  if (it.custom && hintArti && !it.arti) it.arti = hintArti;
  if (it.custom && hintRd && !it.baca) it.baca = hintRd;
  ST.modal = { jenis, urut, pos, it };
  let holder = document.getElementById("bjt-modal-holder");
  if (!holder) { holder = document.createElement("div"); holder.id = "bjt-modal-holder"; document.body.appendChild(holder); }
  const saved = Boolean(ST.simpan[it.key]);
  holder.innerHTML = `
    <div class="bjt-modal-bg" onclick="if(event.target===this)window.__bjtCloseModal()">
      <div class="bjt-modal" tabindex="-1" style="touch-action:pan-y;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div class="bjt-row">
            <span class="bjt-tag ${jenis === "bunpou" || jenis === "szbp" ? "w" : "b"}">${esc(it.badge)}</span>
            ${urut.length > 1 ? `<span class="bjt-tag">${pos + 1}/${urut.length}</span>` : ""}
          </div>
          <button type="button" class="btn sm ghost" onclick="window.__bjtCloseModal()">✕</button>
        </div>
        <div style="text-align:center;margin:10px 0;">
          <div style="font-size:30px;font-weight:800;">${esc(it.judul)}</div>
          ${it.baca ? `<div style="color:var(--cyan);">${esc(it.baca)}</div>` : ""}
          ${it.arti ? `<div style="font-size:18px;font-weight:700;color:#6ee7b7;margin-top:6px;">${esc(it.arti)}</div>` : ""}
          ${it.mirip ? `<div style="display:inline-block;margin-top:8px;padding:4px 12px;border-radius:999px;background:rgba(245,158,11,.16);border:1px solid rgba(245,158,11,.45);color:var(--gold);font-size:15px;font-weight:700;">💡 Kantan: ${klikKata(it.mirip)}</div>` : ""}
          ${it.kanji ? `<div style="font-size:12.5px;color:#cbd5e1;margin-top:6px;">🈷️ Unsur Kanji: ${esc(it.kanji)}</div>` : ""}
        </div>
        ${it.custom ? `
          <div style="margin:8px 0;padding:10px;border-radius:10px;background:rgba(13,16,36,.6);border:1px solid var(--border-light);">
            <div style="font-size:12px;color:var(--gray);margin-bottom:6px;">Kata ini di luar kamus utama — tulis bacaan &amp; artinya sendiri (opsional) sebelum simpan ke Hafalan Khusus Soal:</div>
            <input id="bjt-custom-rd" type="text" value="${esc(it.baca)}" placeholder="Cara baca (kana, opsional)" style="width:100%;box-sizing:border-box;margin-bottom:6px;padding:7px 10px;border-radius:8px;background:rgba(22,27,54,.9);color:#fff;border:1px solid var(--border-light);"/>
            <input id="bjt-custom-arti" type="text" value="${esc(it.arti)}" placeholder="Arti / catatan singkat (bahasa Indonesia)" style="width:100%;box-sizing:border-box;padding:7px 10px;border-radius:8px;background:rgba(22,27,54,.9);color:#fff;border:1px solid var(--border-light);"/>
          </div>
        ` : ""}
        ${it.penjelasan ? `<div style="margin-bottom:8px;font-size:14px;line-height:1.6;">${klikKata(it.penjelasan)}</div>` : ""}
        ${it.rumus ? `<div style="font-size:13px;color:var(--gold);margin-bottom:8px;">📐 ${klikKata(it.rumus)}</div>` : ""}
        ${it.contoh ? `<div class="bjt-box" style="margin-top:0;"><div style="line-height:1.7;">${klikKata(it.contoh)}</div><div style="color:var(--gray);font-size:13px;margin-top:4px;">${esc(it.artiContoh || "")}</div></div>` : ""}
        <div class="bjt-row" style="margin-top:12px;">
          <button type="button" class="btn sm gold" onclick="window.__bjtSimpan()">${saved ? "★ Tersimpan di Hafalan Khusus (Hapus)" : "⭐ Masukkan ke Hafalan Khusus Soal"}</button>
          <button type="button" class="btn sm ghost" onclick="window.__bjtSpeakKartu()">🔊</button>
          ${(jenis === "kata" || jenis === "bunpou") ? `<button type="button" class="btn sm ghost" onclick="window.__bjtFlashDari()">🃏 Flashcard dari sini</button>` : `<button type="button" class="btn sm ghost" onclick="window.__bjtOpenSimpan()">🃏 Buka Hafalan Khusus (${kartuSimpanan().length})</button>`}
        </div>
        <div style="font-size:11.5px;color:var(--gray);margin-top:6px;">ℹ️ Tersimpan di deck terpisah <b>⭐ Khusus Soal</b> — tidak mencampuri hafalan utama.</div>
        ${urut.length > 1 ? `<div class="bjt-row" style="justify-content:space-between;margin-top:12px;">
          <button type="button" class="btn ghost" data-geser="-1" ${pos > 0 ? "" : "disabled"}>← Sebelumnya</button>
          <button type="button" class="btn" data-geser="1" ${pos < urut.length - 1 ? "" : "disabled"}>Berikutnya →</button>
        </div>` : ""}
      </div>
    </div>`;
  const geser = (arah) => { if (urut[pos + arah] !== undefined) bukaMateri(jenis, urut, pos + arah); };
  holder.querySelectorAll("[data-geser]").forEach(t => { t.onclick = () => geser(Number(t.dataset.geser)); });
  const kartu = holder.querySelector(".bjt-modal");
  let x0 = null, y0 = 0;
  kartu.onpointerdown = (e) => { if (!e.target.closest("button,input")) { x0 = e.clientX; y0 = e.clientY; } };
  kartu.onpointerup = (e) => {
    if (x0 === null) return;
    const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) geser(dx < 0 ? 1 : -1);
  };
  kartu.onkeydown = (e) => { if (e.key === "ArrowLeft" && !e.target.closest("input")) geser(-1); if (e.key === "ArrowRight" && !e.target.closest("input")) geser(1); if (e.key === "Escape") window.__bjtCloseModal(); };
  if (!it.custom) kartu.focus({ preventScroll: true });
}

/* ===== Silabus harian ===== */
function isiHari(h) {   // h = 1..PER_HARI
  const potong = (arr) => { const n = Math.ceil(arr.length / PER_HARI); return arr.slice((h - 1) * n, h * n); };
  return {
    kata: potong(kataLevel().map(f => f.id)),
    bunpou: potong(bunpouLevel()),
    paket: h % 3 === 0 ? DATA.manifest.filter(m => m.level === ST.level && m.skill !== "full")[h / 3 - 1] : null
  };
}

function renderSilabusTab() {
  if (ST.hari) {
    const h = ST.hari, { kata, bunpou, paket } = isiHari(h);
    return `
      <div class="bjt-row" style="margin-bottom:10px;">
        <button type="button" class="btn sm ghost" onclick="window.__bjtHari(0)">← Semua hari</button>
        <button type="button" class="btn sm ${ST.hariSelesai[`${ST.level}-${h}`] ? "" : "ghost"}" onclick="window.__bjtSelesai(${h})">${ST.hariSelesai[`${ST.level}-${h}`] ? "✅ Selesai" : "Tandai selesai"}</button>
      </div>
      <h2 style="margin:0 0 10px;">Hari ${h}</h2>
      <h3>📖 Kosakata (${kata.length})</h3>
      <div class="bjt-row" style="margin-bottom:8px;"><button type="button" class="btn gold" onclick="window.__bjtFlashDaftar('kata','${kata.join(",")}')">▶ Flashcard kosakata hari ini</button></div>
      ${barisMateri("kata", kata)}
      <h3 style="margin-top:18px;">📘 Bunpou (${bunpou.length})</h3>
      ${bunpou.length ? `<div class="bjt-row" style="margin-bottom:8px;"><button type="button" class="btn gold" onclick="window.__bjtFlashDaftar('bunpou','${bunpou.join(",")}')">▶ Flashcard bunpou hari ini</button></div>${barisMateri("bunpou", bunpou)}` : ""}
      ${paket ? `<h3 style="margin-top:18px;">📝 Latihan soal</h3><button type="button" class="btn" onclick="window.__bjtOpenExam('${paket.exam_id}')">${esc(paket.title)} →</button>` : ""}`;
  }
  const beres = Object.entries(ST.hariSelesai).filter(([k, v]) => v && k.startsWith(ST.level)).length;
  return `
    <h3 style="margin:0 0 4px;">🗓️ Silabus ${ST.level.toUpperCase()} · ${PER_HARI} hari · selesai ${beres}/${PER_HARI}</h3>
    <div class="jx-muted" style="margin-bottom:10px;font-size:13px;color:var(--gray);">Tiap hari: kosakata + bunpou. Setiap hari ke-3 ada satu paket soal.</div>
    <div class="bjt-grid">${Array.from({ length: PER_HARI }, (_, i) => {
      const h = i + 1, { kata, bunpou, paket } = isiHari(h);
      return `<div class="bjt-card click" onclick="window.__bjtHari(${h})">
        <div style="font-weight:800;">${ST.hariSelesai[`${ST.level}-${h}`] ? "✅ " : ""}Hari ${h}</div>
        <div style="font-size:13px;color:var(--gray);">${kata.length} kosakata · ${bunpou.length} bunpou${paket ? " · 📝 1 paket soal" : ""}</div>
      </div>`;
    }).join("")}</div>`;
}

function redraw() {
  stopTts();
  const root = document.getElementById("bjt-root");
  if (!root) return;
  let body = "";
  if (ST.tab === "ujian") body = !ST.examId ? renderUjianPicker() : ST.view === "setup" ? renderSetup() : ST.view === "result" ? renderHasil() : renderUjianRunner();
  else if (ST.tab === "flashcard") body = renderFlashcardTab();
  else if (ST.tab === "silabus") body = renderSilabusTab();
  else body = renderMateriTab();

  root.innerHTML = `${sedangUjian() ? "" : renderTopHeader()}${body}`;   // tab disembunyikan selama ujian

  // Hydrate inline clickable SVG (pamflet/chirashi/tabel/grafik/denah — kata & bunpou bisa diklik langsung!)
  const liveSvgEl = document.getElementById("bjt-svg-live");
  if (liveSvgEl && ST.examId) {
    const qCur = getQuestionsForExam(ST.examId)[ST.qIndex];
    hydrateSvgContainer(liveSvgEl, liveSvgEl.dataset.src, qCur?.vocab_notes || [], false);
  }

  // Hook audio timeupdate for live synced subtitles
  const audioEl = document.getElementById("bjt-audio");
  if (audioEl && ST.examId) {
    const qs = getQuestionsForExam(ST.examId);
    const q = qs[ST.qIndex];
    const segs = q?.subtitles || [];
    audioEl.addEventListener("timeupdate", () => {
      if (ST.ttsPlaying) return;
      const t = audioEl.currentTime;
      const idx = segs.findIndex(s => t >= (s.start || 0) - 0.15 && t <= (s.end || 9999) + 0.15);
      highlightSub(idx);
    });
    audioEl.addEventListener("play", () => stopTts());
  }
}

function openModal(word, fcId) {
  const fc = findFc(fcId) || findFc(word);
  if (fc) return bukaMateri("kata", [fc.id], 0);
  const clean = String(word || "").replace(/[〜～（）()]/g, "").trim();
  const hit = buildKamusAll().get(clean);
  if (hit) return bukaMateri(hit.jenis, [hit.id], 0);
  if (clean) bukaMateri("szc", [clean], 0);
}

// Global handlers for inline onclick
window.__bjtTab = (t) => { ST.tab = t; if (t === "flashcard") { ST.fcDeckIds = null; ST.fcSource = null; } redraw(); };
window.__bjtOpenExam = (eid) => { Object.assign(ST, { tab: "ujian", examId: eid, qIndex: 0, view: "setup", saring: "all", subtitleMode: "hidden" }); redraw(); window.scrollTo({ top: 0, behavior: "smooth" }); };
window.__bjtCloseExam = () => {
  const keluar = () => { if (sedangUjian()) { tulisSesi(null); clearInterval(_jam); } ST.examId = null; redraw(); };
  if (!sedangUjian()) return keluar();
  window.confirmExit({ title: "Batalkan ujian?", note: "Jawaban ujian ini tidak dinilai.", exitLabel: "Ya, batalkan", stayLabel: "Lanjut ujian" }, keluar);
};
window.__bjtWaktu = (m) => document.querySelectorAll("#jx-times .jx-time").forEach(b => b.classList.toggle("on", Number(b.dataset.m) === m));
window.__bjtMulai = () => {
  const list = getQuestionsForExam(ST.examId);
  const menit = Number(document.querySelector("#jx-times .jx-time.on")?.dataset.m) || 20;
  list.forEach(q => { delete ST.answers[q.id]; delete ST.bookmarks[q.id]; });
  const now = Date.now();
  tulisSesi({ examId: ST.examId, menit, startAt: now, endAt: now + menit * 60000 });
  Object.assign(ST, { mode: "exam", view: "run", examSubmitted: false, qIndex: 0, saring: "all", subtitleMode: "hidden" });
  saveLocal(); redraw(); detak(); window.scrollTo(0, 0);
};
window.__bjtLatihan = () => { getQuestionsForExam(ST.examId).forEach(q => { delete ST.answers[q.id]; delete ST.revealed[q.id]; }); saveLocal(); Object.assign(ST, { mode: "study", view: "run", examSubmitted: false, qIndex: 0, saring: "all", subtitleMode: "hidden" }); redraw(); };
window.__bjtReview = () => { Object.assign(ST, { mode: "exam", view: "run", examSubmitted: true, qIndex: 0, saring: "all", subtitleMode: "bilingual" }); redraw(); window.scrollTo(0, 0); };
window.__bjtKeHasil = () => { ST.view = "result"; redraw(); window.scrollTo(0, 0); };
window.__bjtJumpIdx = (i) => { ST.qIndex = Math.max(0, i); if (ST.mode === "exam" && !ST.examSubmitted) ST.subtitleMode = "hidden"; redraw(); window.scrollTo({ top: 0, behavior: "smooth" }); };
window.__bjtJumpQId = (qid) => {
  window.__bjtCloseModal();
  const hit = findExamOfQuestion(qid);
  if (!hit) return;
  ST.tab = "ujian"; ST.examId = hit.examId; ST.qIndex = hit.qIndex; ST.mode = "study"; ST.view = "run";
  redraw();
  window.scrollTo({ top: 0, behavior: "smooth" });
};
window.__bjtPick = (n) => {
  if (ST.mode === "exam" && ST.examSubmitted) return;
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q) return;
  ST.answers[q.id] = n;
  saveLocal();
  if (ST.mode === "study") return window.__bjtCheck();
  if (!sedangUjian()) return redraw();
  document.querySelectorAll(".bjt-opt").forEach((b, i) => b.classList.toggle("sel", i + 1 === n));
  document.querySelectorAll(".bjt-qgrid .bjt-qnum")[ST.qIndex]?.classList.add("ans");
  const list = getQuestionsForExam(ST.examId), el = document.querySelector("#bjt-terjawab b");
  if (el) el.textContent = list.filter(x => ST.answers[x.id] !== undefined).length;
};
window.__bjtCheck = () => {
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q) return;
  ST.revealed[q.id] = true;
  if (q.subtitles?.length) {
    ST.subtitleMode = "bilingual";
    const ci = q.subtitles.findIndex(s => s.role === "clue");
    if (ci >= 0) ST.openScript[`${q.id}#${ci}`] = true;
  }
  saveLocal();
  redraw();
};
window.__bjtHide = () => {
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q) return;
  delete ST.revealed[q.id];
  delete ST.answers[q.id];
  ST.subtitleMode = "hidden";
  saveLocal();
  redraw();
};
window.__bjtSubmitExam = () => {
  const belum = getQuestionsForExam(ST.examId).filter(q => ST.answers[q.id] === undefined).length;
  window.confirmExit({ title: "Kumpulkan ujian?", note: belum ? `Masih ada ${belum} soal belum dijawab.` : "Semua soal sudah dijawab.", exitLabel: "Kumpulkan", stayLabel: "Periksa lagi" }, () => kumpulkan(false));
};
window.__bjtSubMode = (m) => { ST.subtitleMode = m; redraw(); };
window.__bjtRewind = () => { const a = document.getElementById("bjt-audio"); if (a) a.currentTime = Math.max(0, a.currentTime - 5); };
window.__bjtAudioRate = (r) => { const a = document.getElementById("bjt-audio"); if (a) a.playbackRate = r; };
window.__bjtSpeak = (t) => speakJp(t);
window.__bjtPlayClip = (s, e) => playClip(s, e);
window.__bjtPlayTtsAll = () => {
  if (ST.ttsPlaying) { stopTts(); return; }
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q?.subtitles?.length) return;
  if (ST.subtitleMode === "hidden") { ST.subtitleMode = "bilingual"; redraw(); setTimeout(() => playTtsSeq(q.subtitles), 50); }
  else playTtsSeq(q.subtitles);
};
window.__bjtSubClick = (i, s, e) => {
  playClip(s, e);
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  const rev = ST.mode === "exam" ? ST.examSubmitted : Boolean(ST.revealed[q?.id]);
  if (q && rev) {
    ST.openScript[`${q.id}#${i}`] = true;
    redraw();
    setTimeout(() => document.getElementById(`bjt-sc-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  }
};
window.__bjtToggleScript = (i) => {
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q) return;
  const k = `${q.id}#${i}`;
  ST.openScript[k] = !ST.openScript[k];
  redraw();
};
window.__bjtToggleAllScript = (open) => {
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q?.subtitles) return;
  q.subtitles.forEach((_, i) => { if (open) ST.openScript[`${q.id}#${i}`] = true; else delete ST.openScript[`${q.id}#${i}`]; });
  redraw();
};
window.__bjtModal = (w, fcId) => openModal(w, fcId);
window.__bjtTap = (jenis, id, hint = "", rd = "") => bukaMateri(jenis, [jenis === "bunpou" ? Number(id) : id], 0, hint, rd);
window.__bjtOpenSimpan = () => {
  window.__bjtCloseModal();
  ST.fcDeckIds = null;
  ST.fcSource = ST.examId ? { examId: ST.examId, qIndex: ST.qIndex } : null;
  ST.materi = "simpan";
  ST.nomor = -1;
  ST.status = "all";
  ST.tab = "flashcard";
  redraw();
  window.scrollTo({ top: 0, behavior: "smooth" });
};
window.__bjtToggleSimpanKey = (k) => {
  if (!k) return;
  if (ST.simpan[k]) delete ST.simpan[k]; else ST.simpan[k] = true;
  saveLocal(); redraw();
};
window.__bjtSimpanSemuaSoal = () => {
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q) return;
  const { bpList, kataList } = ekstrakSumizumiSoal(q);
  let added = 0;
  for (const h of [...bpList, ...kataList]) {
    if (!ST.simpan[h.key]) { ST.simpan[h.key] = true; added++; }
  }
  saveLocal(); redraw();
  if (window.toast) window.toast(added ? `⭐ +${added} kata & bunpou masuk ke Hafalan Khusus Soal!` : "Semua kata & bunpou soal ini sudah ada di Hafalan Khusus.");
};
window.__bjtClearSimpan = () => {
  if (!confirm("Kosongkan semua kata & bunpou di Hafalan Khusus Soal?")) return;
  ST.simpan = {};
  saveLocal(); redraw();
};
window.__bjtLevel = (v) => { Object.assign(ST, { level: v, examId: null, hari: null, mBlok: 0, nomor: -1, fcDeckIds: null }); saveLocal(); redraw(); };
window.__bjtBuka = (jenis, pos, el) => bukaMateri(jenis, el.dataset.ids.split(",").map(v => jenis === "kata" ? v : Number(v)), pos);
window.__bjtMateri = (f, v) => { ST[f] = v; if (f !== "mBlok") ST.mBlok = 0; if (f === "mJenis") ST.mKelas = "all"; redraw(); };
window.__bjtFlashDaftar = (jenis, ids) => hafalkan(kartuDari(jenis, ids.split(",").map(v => jenis === "kata" ? v : Number(v))), "flashcard");
window.__bjtFlashDari = () => { const m = ST.modal; window.__bjtCloseModal(); hafalkan(kartuDari(m.jenis, m.urut.slice(m.pos)), "flashcard"); };
window.__bjtSimpan = () => {
  const { jenis, urut, pos, it } = ST.modal;
  const k = it.key;
  if (ST.simpan[k]) {
    delete ST.simpan[k];
  } else if (jenis === "szc") {
    const r = (document.getElementById("bjt-custom-rd")?.value || "").trim();
    const a = (document.getElementById("bjt-custom-arti")?.value || "").trim();
    ST.simpan[k] = { w: String(it.judul), r, a };
  } else {
    ST.simpan[k] = true;
  }
  saveLocal(); redraw(); bukaMateri(jenis, urut, pos);
};
window.__bjtSpeakKartu = () => { const it = ST.modal?.it; if (it) speakJp(it.speak || it.judul); };
window.__bjtHari = (h) => { ST.hari = h || null; redraw(); window.scrollTo(0, 0); };
window.__bjtSelesai = (h) => { const k = `${ST.level}-${h}`; ST.hariSelesai[k] = !ST.hariSelesai[k]; saveLocal(); redraw(); };
window.__bjtCloseModal = () => { const h = document.getElementById("bjt-modal-holder"); if (h) h.innerHTML = ""; };
window.__bjtZoomImg = (src) => {
  let h = document.getElementById("bjt-modal-holder");
  if (!h) { h = document.createElement("div"); h.id = "bjt-modal-holder"; document.body.appendChild(h); }
  const isSvg = /\.svg(\?|$)/i.test(src) && !sedangUjian();
  h.innerHTML = `<div class="bjt-modal-bg" onclick="if(event.target===this)window.__bjtCloseModal()"><div style="max-width:95vw;max-height:92vh;display:flex;flex-direction:column;align-items:flex-end;gap:8px;"><div class="bjt-row" style="width:100%;justify-content:space-between;">${isSvg ? `<span style="font-size:12.5px;color:var(--cyan);font-weight:700;">✨ Klik langsung kata/bunpou di gambar ini untuk belajar &amp; simpan</span>` : `<span></span>`}<button type="button" class="btn sm" onclick="window.__bjtCloseModal()">✕ Tutup</button></div>${isSvg ? `<div id="bjt-svg-zoom" class="bjt-svg-live zoom" style="overflow:auto;max-height:84vh;width:min(94vw,960px);border-radius:12px;"><img src="${src}" style="width:100%;border-radius:12px;background:#fff;" /></div>` : `<img src="${src}" style="max-width:94vw;max-height:84vh;border-radius:12px;background:#fff;box-shadow:0 20px 60px rgba(0,0,0,.6);" />`}</div></div>`;
  if (isSvg) {
    const qCur = ST.examId ? getQuestionsForExam(ST.examId)[ST.qIndex] : null;
    hydrateSvgContainer(document.getElementById("bjt-svg-zoom"), src, qCur?.vocab_notes || [], true);
  }
};
window.__bjtEnterQuestionDeck = () => {
  const q = getQuestionsForExam(ST.examId)[ST.qIndex];
  if (!q) return;
  const ids = [], seen = new Set();
  for (const v of (q.vocab_notes || [])) { const fc = findFc(v.fc_id || v.word); if (fc && !seen.has(fc.id)) { seen.add(fc.id); ids.push(fc.id); } }
  for (const s of (q.subtitles || [])) for (const h of (s.vocab_hits || [])) { const fc = findFc(h.fc_id || h.word); if (fc && !seen.has(fc.id)) { seen.add(fc.id); ids.push(fc.id); } }
  if (!ids.length) DATA.flashcards.slice(0, 20).forEach(f => ids.push(f.id));
  ST.fcDeckIds = ids;
  ST.fcDeckTitle = `Deck Pembelajaran Soal ${q.id} (${ids.length} Kosakata)`;
  ST.fcSource = { examId: ST.examId, qIndex: ST.qIndex };
  ST.fcIndex = 0; ST.fcFlipped = false; ST.tab = "flashcard";
  redraw();
};
window.__bjtLearnOpt = (txt) => {
  const fc = findFc(txt);
  if (fc) openModal(fc.front_jp, fc.id);
  else window.__bjtEnterQuestionDeck();
};
window.__bjtBackToQ = () => {
  if (!ST.fcSource) return;
  ST.tab = "ujian"; ST.examId = ST.fcSource.examId; ST.qIndex = ST.fcSource.qIndex;
  redraw();
};
window.__bjtResetDeck = () => { ST.fcDeckIds = null; ST.fcSource = null; redraw(); };
window.__bjtHafal = (mode) => hafalkan(pilihanKartu().pool, mode);
window.__bjtPilih = (f, v) => { ST[f] = v; if (f === "materi" || f === "kelas") ST.nomor = -1; redraw(); };
window.__bjtTandai = (qid) => { ST.bookmarks[qid] = !ST.bookmarks[qid]; saveLocal(); redraw(); };
window.__bjtSaring = (v) => {
  ST.saring = v; redraw();
  const nomor = document.querySelector(".bjt-qgrid .bjt-qnum");
  if (nomor && !document.querySelector(".bjt-qgrid .bjt-qnum.cur")) nomor.click();
};

async function renderBjtPage(initialTab = "ujian") {
  stopTts();
  if (!CTX?.state?.user) {
    setTimeout(() => window.route && window.route("login"), 0);
    return `<div class="panel">Memuat…</div>`;
  }
  if (!hasBjtAccess()) return renderLocked();
  loadLocal();
  ST.tab = initialTab;
  try {
    await ensureData();
    // progres FSRS dibaca ulang tiap buka halaman, untuk saringan status
    try { DATA.srs = (await CTX.FB.loadSRS("ssw-bjt")) || {}; } catch (e) { console.warn("bjt srs:", e.message); DATA.srs = {}; }
  } catch (e) {
    return `<div class="panel bjt-wrap">${CSS}<h3>Gagal memuat data BJT</h3><p>${esc(e.message || e)}</p></div>`;
  }
  pulihkanSesi();
  setTimeout(() => { redraw(); if (bacaSesi()) detak(); }, 0);
  return `<div class="panel bjt-wrap"><link rel="stylesheet" href="./css/jlpt-center.css">${CSS}<div id="bjt-root">Memuat BJT Business Japanese Center…</div></div>`;
}

export const BJT_ROUTES = {
  bjt: () => renderBjtPage("ujian"),
  "bjt-ujian": () => renderBjtPage("ujian"),
  "bjt-flashcard": () => renderBjtPage("flashcard"),
  "bjt-silabus": () => renderBjtPage("silabus"),
  "bjt-bunpou": () => { ST.mJenis = "bunpou"; return renderBjtPage("materi"); },
  "bjt-rangkuman": () => renderBjtPage("materi")
};
