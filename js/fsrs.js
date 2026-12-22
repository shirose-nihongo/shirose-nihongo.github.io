/* FSRS-4.5 (Free Spaced Repetition Scheduler), parameter bawaan, tanpa dependensi.
 * Dipakai oleh semua flashcard (JLPT, JFT, SSW). Satu kartu = objek biasa; field FSRS ditambahkan di tempat:
 *   s = stabilitas (hari), d = kesulitan 1–10, lr = waktu review terakhir (ms), lapses, reps.
 * Kartu lama (hanya interval/due) otomatis dimigrasi: s = interval, d = 5.
 * rating: 1 = lupa (Again), 2 = ragu (Hard), 3 = ingat (Good), 4 = mudah (Easy). */
const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
const DECAY = -0.5, FACTOR = 19 / 81, DAY = 86400000, MIN = 60000;
export const RETENTION = 0.9;   // target peluang ingat saat kartu muncul lagi
const clampD = (d) => Math.min(10, Math.max(1, d));
const initS = (g) => Math.max(0.1, W[g - 1]);
const initD = (g) => clampD(W[4] - W[5] * (g - 3));

/** peluang masih ingat setelah t hari dengan stabilitas s */
export const retrievability = (t, s) => Math.pow(1 + FACTOR * Math.max(0, t) / s, DECAY);
/** interval (hari, bulat) agar peluang ingat = r */
export const intervalDays = (s, r = RETENTION) => Math.min(365, Math.max(1, Math.round(s / FACTOR * (Math.pow(r, 1 / DECAY) - 1))));

/** Ubah kartu sesuai rating. Mengembalikan kartu yang sama (sudah diubah): s, d, lr, lapses, reps, interval (hari), due (ms). */
export function review(card, rating, now = Date.now()) {
  const g = rating >= 4 ? 4 : rating === 2 ? 2 : rating <= 1 ? 1 : 3;
  const baru = !(card.s > 0);
  if (baru && card.interval > 0 && (card.n || 0) > 0) {   // kartu lama: perkirakan dari interval-nya
    card.s = Math.max(0.5, card.interval); card.d = 5;
    card.lr = card.due ? card.due - card.interval * DAY : now;
  }
  if (!(card.s > 0)) {
    card.s = initS(g); card.d = initD(g);
  } else {
    const t = Math.max(0, (now - (card.lr ?? now)) / DAY), r = retrievability(t, card.s);
    const d1 = clampD(card.d - W[6] * (g - 3));
    const d = clampD(W[7] * initD(3) + (1 - W[7]) * d1);   // tarik ke arah kesulitan awal
    if (g === 1) {
      card.s = Math.min(card.s, Math.max(0.1, W[11] * Math.pow(card.d, -W[12]) * (Math.pow(card.s + 1, W[13]) - 1) * Math.exp((1 - r) * W[14])));
    } else {
      const hard = g === 2 ? W[15] : 1, easy = g === 4 ? W[16] : 1;
      card.s = card.s * (1 + Math.exp(W[8]) * (11 - card.d) * Math.pow(card.s, -W[9]) * (Math.exp((1 - r) * W[10]) - 1) * hard * easy);
    }
    card.d = d;
  }
  card.lr = now;
  card.reps = (card.reps || 0) + 1;
  if (g === 1) { card.lapses = (card.lapses || 0) + 1; card.interval = 1; card.due = now + 10 * MIN; }   // lupa: muncul lagi sebentar lagi
  else { card.interval = intervalDays(card.s); card.due = now + card.interval * DAY; }
  return card;
}

if (typeof window !== "undefined") window.FSRS = { review, retrievability, intervalDays, RETENTION };
