# Kurikulum 50 bab (susunan sendiri, bukan urutan Irodori).
# Sumber bahan: data Irodori 入門/初級1/初級2 yang sudah dirapikan.
# - Bunpou: diurutkan ulang pakai progresi sendiri (kalimat benda → keberadaan → kata kerja
#   → kata sifat → lampau → bentuk て → bentuk biasa → ... → pasif, perintah, kehendak).
# - Kosakata: dipindah ke bab yang temanya cocok (aturan kata kunci + peta tema per bab sumber).
# - Kanji: masuk ke bab tempat kosakata yang memakai kanji itu pertama kali muncul.
import json, re, sys, os
D = sys.argv[1] if len(sys.argv) > 1 else '.'
J = lambda f: json.load(open(os.path.join(D, 'data', f)))
strip = lambda s: re.sub(r'\[[^\]]*\]', '', s)

# (judul, judul_jp, target, [bunpou "lv-no"])
B = [
 # ---------- Tahap 1 · Pemula (A1): diri sendiri & sekitar ----------
 ("Salam pertama", "はじめてのあいさつ", "Bisa memberi salam pagi/siang/malam, berterima kasih, dan minta maaf.", ["0-101"]),
 ("Di kelas: angka & ungkapan kelas", "教室のことば・数字", "Bisa menyebut angka 0–10 dan memakai ungkapan kelas (sekali lagi, pelan-pelan).", ["0-201"]),
 ("Nama & asal", "名前と出身", "Bisa menyebut nama dan asal, serta bertanya nama/asal orang lain.", ["0-301", "0-302", "0-303", "0-304"]),
 ("Pekerjaan, umur & angka", "仕事・年齢・数字", "Bisa menyebut pekerjaan, umur, dan angka besar, serta menjawab 'bukan' dan 'juga'.", ["0-305", "0-306", "0-402"]),
 ("Barang di sekitarku", "身の回りのもの", "Bisa menunjuk barang dan menyebut pemiliknya.", ["0-404", "0-1602", "0-1101"]),
 ("Keluarga", "家族", "Bisa memperkenalkan anggota keluarga dan tempat tinggal mereka.", ["0-401", "0-403"]),
 ("Di dalam rumah", "家の中", "Bisa menjelaskan ruangan dan barang yang ada di rumah.", ["0-701", "0-702", "0-703", "0-805"]),
 ("Mencari orang & barang", "人やものをさがす", "Bisa bertanya dan menjelaskan di mana orang/barang berada.", ["0-802", "0-803", "0-804", "0-1402", "0-1401"]),
 ("Jam, hari & tanggal", "時間・曜日・日付", "Bisa menyebut jam, hari, tanggal, dan rentang waktu, serta memastikan informasi.", ["0-902", "0-1002"]),
 ("Rutinitas pagi", "朝の習慣", "Bisa menceritakan kegiatan pagi dan jam melakukannya.", ["0-503", "0-504", "0-505", "0-901"]),
 ("Kebiasaan seminggu", "一週間の生活", "Bisa menceritakan seberapa sering, di mana, dan dengan siapa melakukan kegiatan.", ["0-506", "0-1104", "0-801", "0-1105"]),
 ("Makanan favorit", "好きな食べ物", "Bisa bilang suka/tidak suka dan menanyakan selera orang lain.", ["0-501", "0-502", "0-1102"]),
 ("Di kafe & restoran", "カフェ・レストラン", "Bisa memesan makanan/minuman dengan jumlah dan pilihan.", ["0-601", "0-602", "0-603", "0-604"]),
 ("Kamar & lingkungan rumah", "部屋と近所", "Bisa menggambarkan kamar dan lingkungan dengan kata sifat.", ["0-704", "0-705", "0-1103", "0-1403"]),
 ("Belanja di toko", "店で買い物", "Bisa mencari barang, menanyakan harga, dan memberi komentar.", ["0-1601", "0-1603", "0-1501", "0-1502"]),
 ("Naik kereta & bus", "電車とバス", "Bisa memastikan tujuan kendaraan, naik/turun/transit, dan menyebut rute.", ["0-1301", "0-1302", "0-1305", "0-1306"]),
 ("Berangkat kerja", "通勤", "Bisa menjelaskan naik apa dan berapa lama perjalanan.", ["0-1303", "0-1304", "0-1804"]),
 ("Mengajak teman", "友だちを誘う", "Bisa memberi info acara, mengajak, menerima, dan menolak ajakan.", ["0-1201", "0-1202", "0-1203", "0-1204", "0-1205", "0-903"]),
 ("Akhir pekan kemarin", "先週末のこと", "Bisa menceritakan kegiatan dan kesan hari yang sudah lewat.", ["0-1701", "0-1702", "0-1703", "0-1704", "0-1705"]),
 ("Liburan impian", "行ってみたいところ", "Bisa menyebut keinginan dan menceritakan kegiatan berurutan.", ["0-1801", "0-1802", "0-1803", "0-1805", "0-1806"]),
 # ---------- Tahap 2 · Dasar (A2 awal): hidup sehari-hari di Jepang ----------
 ("Minta tolong di tempat kerja", "職場でのお願い", "Bisa meminta tolong dan meminjam dengan tingkat kesopanan yang pas.", ["0-1001", "0-1003", "1-602", "1-903"]),
 ("Ngobrol santai: cuaca hari ini", "友だちとの会話", "Bisa ngobrol santai dengan bentuk biasa (普通形) dan partikel akhir よ／ね／よね, misalnya soal cuaca.", ["1-101", "1-203", "2-1006", "1-401", "1-402", "1-403"]),
 ("Sedang apa? Sudah apa?", "今、何をしていますか", "Bisa menceritakan kegiatan yang sedang/sudah berlangsung dan urutan kegiatan.", ["1-104", "1-204", "2-405", "2-105"]),
 ("Aturan asrama: boleh & tidak", "寮のルール", "Bisa minta izin dan memahami larangan.", ["1-904", "1-1403", "1-1502", "2-404", "1-702"]),
 ("Hobi & kemampuan", "趣味とできること", "Bisa menceritakan hal yang disukai dan hal yang bisa dilakukan.", ["1-201", "1-202", "1-205", "1-503", "1-304", "2-304"]),
 ("Musim & perkiraan cuaca", "季節・天気予報", "Bisa membicarakan musim, perkiraan cuaca, dan perubahan.", ["1-404", "1-405", "2-1104", "1-301", "1-305"]),
 ("Membandingkan & memilih", "比べる・選ぶ", "Bisa membandingkan dua hal atau lebih (tempat, makanan, barang) dan memilih yang paling ...", ["1-302", "1-303", "1-1103", "1-1104", "2-1205"]),
 ("Rasa makanan", "食べ物の味", "Bisa menggambarkan rasa dan kesan makanan, serta menyebut contoh.", ["1-1201", "1-1202", "1-1203", "1-1204", "1-306", "1-307"]),
 ("Penampilan & sifat orang", "人の見た目と性格", "Bisa menggambarkan ciri fisik dan sifat orang.", ["1-902", "2-201", "2-202", "1-501", "1-1503"]),
 ("Pengalaman", "経験", "Bisa menceritakan pengalaman, hal yang sudah/belum dilakukan, dan mencoba hal baru.", ["1-802", "1-801", "2-802", "1-1001", "1-1603", "1-803"]),
 ("Jadwal & kegiatan rutin", "予定と習い事", "Bisa menjelaskan jadwal, sebelum/sesudah, dan berapa kali.", ["1-804", "1-805", "1-1004", "1-102", "1-103", "1-1002"]),
 ("Janjian & terlambat", "待ち合わせ・遅刻", "Bisa membuat janji, memberi alasan, dan mengusulkan pengganti.", ["1-703", "1-1401", "1-1402", "1-701", "1-603", "1-502"]),
 ("Sakit & ke klinik", "病気・クリニック", "Bisa menjelaskan keadaan sakit dan memahami keharusan/larangan.", ["1-1501", "2-902", "1-601", "1-1404", "1-1608", "1-1602"]),
 ("Hidup sehat", "健康な生活", "Bisa memberi dan menerima saran kesehatan.", ["1-1601", "1-1607", "2-504", "1-1604", "1-1605", "1-1606"]),
 ("Hadiah & saling membantu", "プレゼント・助け合い", "Bisa menceritakan memberi/menerima barang dan bantuan, serta berterima kasih.", ["1-1701", "1-1702", "1-1703", "2-1804", "1-1806"]),
 # ---------- Tahap 3 · Dasar lanjut (A2): kerja & masyarakat ----------
 ("Kabar & pengumuman", "ニュース・お知らせ", "Bisa menyampaikan kabar dari orang lain, memahami pengumuman warga, dan berpendapat.", ["1-1801", "1-1802", "1-1803", "1-1804", "1-1805"]),
 ("Belajar & perpustakaan", "勉強・図書館", "Bisa menanyakan arti/cara baca, alasan, cara belajar, dan memakai perpustakaan/fasilitas belajar.", ["1-901", "1-907", "1-906", "1-905", "2-101", "2-102", "2-801"]),
 ("Mesin & alat di kantor", "職場の機械", "Bisa menjelaskan cara pakai alat, keadaan alat, dan menawarkan bantuan.", ["1-1301", "1-1302", "1-1304", "2-1301", "1-1003"]),
 ("Layanan di kota: kalau ...", "町のサービス", "Bisa bertanya harus bagaimana kalau ada masalah dan memakai layanan kota.", ["1-1303", "2-703", "2-1001", "2-503", "1-1105"]),
 ("Belanja pakaian", "服を買う", "Bisa mencoba, memilih, dan menceritakan masalah dengan barang.", ["2-1101", "2-1102", "2-1105", "2-1201", "1-1101", "1-1102"]),
 ("Kuliner & cara makan", "地元の料理・食べ方", "Bisa memesan sesuai keinginan, memberi alasan, dan memahami cara makan.", ["2-301", "2-302", "2-303", "2-401", "2-402", "2-403"]),
 ("Jalan-jalan: bisa & tidak bisa", "観光・できること", "Bisa menceritakan apa yang bisa/tidak bisa dilakukan saat wisata.", ["2-502", "2-602", "2-603", "2-604", "2-501", "2-505"]),
 ("Rencana & keputusan", "計画・決めたこと", "Bisa menyampaikan rencana, niat, dan keputusan.", ["2-601", "2-1803", "2-1801", "2-1802", "1-1807"]),
 ("Rekan kerja baru", "新しい同僚", "Bisa menceritakan hal yang baru saja terjadi dan memperkenalkan orang lebih rinci.", ["2-103", "2-104", "2-106", "2-903", "2-1302"]),
 ("Tradisi & barang buatan Jepang", "日本の行事・ものづくり", "Bisa menjelaskan tradisi dan barang (dibuat dari apa, oleh siapa).", ["2-701", "2-901", "2-907", "2-1203", "2-702"]),
 ("Tata krama & ditegur", "マナー・注意される", "Bisa memahami tata krama acara resmi dan menceritakan pengalaman ditegur.", ["2-1103", "2-1005", "2-1002", "2-905", "2-1003", "2-1004"]),
 ("Elektronik & barang praktis", "電気製品・便利なもの", "Bisa membandingkan kegunaan barang dan menjelaskan cara memakai.", ["2-1204", "2-1503", "2-1502", "2-1202", "2-1401", "2-906"]),
 ("Lingkungan & sampah", "環境・ごみ", "Bisa memahami aturan buang sampah dan hemat energi.", ["2-1501", "2-1303", "2-1602", "2-904"]),
 ("Bencana & keadaan darurat", "災害・緊急", "Bisa memahami peringatan, perintah petugas, dan memastikan informasi.", ["2-1601", "2-1603"]),
 ("Kemajuan diri & cita-cita", "上達・将来の夢", "Bisa menceritakan perubahan diri selama di Jepang dan cita-cita.", ["2-1701", "2-1702", "2-1703", "2-1805"]),
]
assert len(B) == 50
TAHAP = lambda i: "Tahap 1 · Pemula (A1)" if i <= 20 else "Tahap 2 · Dasar (A2 awal)" if i <= 35 else "Tahap 3 · Dasar lanjut (A2)"

LV = ['ir0', 'ir1', 'ir2']
KS = {lv: J(f'kosakata-{lv}.json') for lv in LV}
BP = {lv: J(f'bunpou-{lv}.json') for lv in LV}
KJ = {lv: J(f'kanji-{lv}.json') for lv in LV}

# cek: setiap bunpou dipakai tepat sekali
allbp = [f"{lv[2]}-{x['no']}" for lv in LV for x in BP[lv]]
used = [b for x in B for b in x[3]]
dup = {b for b in used if used.count(b) > 1}; miss = set(allbp) - set(used); extra = set(used) - set(allbp)
assert not dup and not miss and not extra, (dup, miss, extra)

# ---- kosakata: peta default bab sumber -> bab baru ----
SRC = {
 'ir0': {1: 1, 2: 2, 3: 3, 4: 6, 5: 12, 6: 13, 7: 7, 8: 8, 9: 10, 10: 21, 11: 11, 12: 18, 13: 16, 14: 14, 15: 15, 16: 15, 17: 19, 18: 20},
 'ir1': {1: 23, 2: 25, 3: 26, 4: 22, 5: 27, 6: 32, 7: 32, 8: 30, 9: 37, 10: 31, 11: 27, 12: 28, 13: 38, 14: 24, 15: 33, 16: 34, 17: 35, 18: 36},
 'ir2': {1: 44, 2: 29, 3: 28, 4: 41, 5: 42, 6: 42, 7: 36, 8: 43, 9: 45, 10: 46, 11: 40, 12: 47, 13: 37, 14: 39, 15: 48, 16: 49, 17: 50, 18: 50},
}
# ---- kategori tema: (nama, regex arti (dicocokkan di awal arti), regex kata, bab untuk kata dasar, bab untuk kata lanjutan) ----
W = lambda xs: r'^(' + '|'.join(xs) + r')\b'
CAT = [
 ('angka', None, r'^[\d,]+$|^\d+個$|^何個$|^〜個$', 4, 4),
 ('umur', None, r'歳', 4, 4),
 ('lantai', None, r'^(\d+|何|〜)階$|^(入口|出口|非常口|化粧室|上り|下り|フロア)$', 8, 8),
 ('harga', None, r'円', 15, 15),
 ('profesi', W(['guru', 'dokter', 'perawat', 'karyawan', 'pegawai', 'insinyur', 'pelajar', 'mahasiswa', 'siswa', 'teknisi', 'koki', 'sopir', 'petani', 'pekerja', 'staf', 'atasan', 'bos', 'direktur', 'manajer', 'pekerjaan', 'perusahaan', 'kantor', 'pemagang', 'peserta magang']), None, 4, 44),
 ('keluarga', W(['ayah', 'ibu', 'kakak', 'adik', 'suami', 'istri', 'anak', 'keluarga', 'kakek', 'nenek', 'cucu', 'orang ?tua', 'paman', 'bibi', 'putra', 'putri', 'saudara', 'bayi']), None, 6, 29),
 ('tubuh', W(['kepala', 'mata', 'hidung', 'telinga', 'mulut', 'gigi', 'leher', 'bahu', 'tangan', 'kaki', 'punggung', 'perut', 'dada', 'jari', 'pinggang', 'lengan', 'badan', 'tubuh', 'wajah', 'muka']), None, 34, 34),
 ('warna', W(['merah', 'biru', 'hijau', 'kuning', 'hitam', 'putih', 'cokelat', 'coklat', 'abu-abu', 'ungu', 'oranye', 'krem', 'khaki', 'warna']), None, 40, 40),
 ('cuaca', W(['hujan', 'salju', 'cerah', 'berawan', 'mendung', 'angin', 'cuaca', 'topan', 'petir', 'musim']), None, 26, 26),
 ('waktu', W(['pukul', 'jam', 'menit', 'hari (senin|selasa|rabu|kamis|jumat|sabtu|minggu)', 'januari', 'februari', 'maret', 'april', 'mei', 'juni', 'juli', 'agustus', 'september', 'oktober', 'november', 'desember', 'bulan', 'tanggal', 'pagi', 'siang', 'sore', 'malam', 'kemarin', 'besok', 'hari ini', 'lusa', 'minggu (ini|depan|lalu)', 'tahun']), None, 9, 31),
 ('kendaraan', W(['kereta', 'bus', 'taksi', 'pesawat', 'kapal', 'sepeda', 'mobil', 'motor', 'jalan kaki']), None, 17, 32),
 ('stasiun', W(['stasiun', 'bandara', 'halte', 'peron', 'jalur', 'gerbang tiket', 'tiket']), None, 16, 42),
 ('toko', W(['supermarket', 'toko', 'department store', 'minimarket', 'pusat perbelanjaan', 'mal', 'apotek', 'drugstore', 'home ?center']), None, 14, 39),
 ('barang', W(['tas', 'kamera', 'baterai', 'payung', 'kalender', 'ponsel', 'telepon genggam', 'kunci', 'dompet', 'jam tangan', 'buku', 'pulpen', 'pena', 'pensil', 'kacamata', 'senter', 'casing', 'kabel', 'tempat bekal', 'kotak bekal', 'buku catatan', 'kamus', 'kartu']), None, 5, 38),
]
CATRE = [(n, re.compile(ra, re.I) if ra else None, re.compile(rk) if rk else None, x, y) for n, ra, rk, x, y in CAT]
def target(lv, w):
    j = w.get('jenis')
    for n, ra, rk, x, y in CATRE:
        hit = (rk and rk.search(w['kata'])) or (ra and j in ('KB',) and ra.search(w['arti'].strip()))
        if n in ('angka', 'lantai', 'umur', 'harga') and lv != 'ir0': hit = False
        if hit:
            return x if lv == 'ir0' else y
    if lv == 'ir1' and w['bab'] == 1 and j in ('KET', 'UNG'): return 22
    if lv == 'ir0' and w['bab'] == 13 and j != 'KB': return 17
    if lv == 'ir0' and w['bab'] == 10 and j == 'KB': return 5
    return SRC[lv][w['bab']]

ORD = ['KK1', 'KK2', 'KK3', 'KB', 'KSい', 'KSな', 'KET', 'UNG']
key = lambda w: w['jenis'] + (str(w['grup']) if w['jenis'] == 'KK' else '')
vocab = {i: [] for i in range(1, 51)}
for lv in LV:
    for w in KS[lv]:
        t = target(lv, w)
        vocab[t].append(dict(lv=lv, no=w['no'], kata=w['kata'], kana=w['kana'], arti=w['arti'], jenis=key(w), bab_asal=w['bab']))
for i in vocab: vocab[i].sort(key=lambda w: (ORD.index(w['jenis']), LV.index(w['lv'])))

# ---- kanji: bab pertama kosakata yang memakai kanji itu ----
first = {}
for i in range(1, 51):
    for w in vocab[i]:
        for ch in w['kata']:
            first.setdefault(ch, i)
kanji = {i: [] for i in range(1, 51)}
for lv in LV:
    for k in KJ[lv]:
        i = first.get(k['k'], SRC[lv][k['bab']])
        kanji[i].append(dict(lv=lv, no=k['no'], k=k['k'], a=k['a'], jlpt=k.get('lv', '')))

bpidx = {f"{lv[2]}-{x['no']}": (lv, x) for lv in LV for x in BP[lv]}
out = []
for i, (judul, jp, tujuan, bps) in enumerate(B, 1):
    out.append(dict(bab=i, tahap=TAHAP(i), judul=judul, judul_jp=jp, tujuan=tujuan,
        bunpou=[dict(lv=bpidx[b][0], no=bpidx[b][1]['no'], pola=bpidx[b][1]['pola'], arti=bpidx[b][1]['arti']) for b in bps],
        kosakata=vocab[i], kanji=kanji[i]))
json.dump(out, open(os.path.join(D, 'data', 'kurikulum-50.json'), 'w'), ensure_ascii=False, indent=1)

NAMA = {'KK1': 'Kata kerja grup 1', 'KK2': 'Kata kerja grup 2', 'KK3': 'Kata kerja grup 3', 'KB': 'Kata benda', 'KSい': 'Kata sifat い', 'KSな': 'Kata sifat な', 'KET': 'Keterangan', 'UNG': 'Ungkapan'}
L = ['# Kurikulum Shirose 50 Bab', '',
     'Satu jalur belajar 50 bab, dari nol sampai A2. Disusun sendiri:', '',
     '- **Tema** dibuat baru, berjalan dari diri sendiri → rumah & sekitar → kegiatan harian → hidup di Jepang → kerja & masyarakat.',
     '- **Bunpou** diurutkan ulang dengan progresi sendiri: kalimat benda → keberadaan (あります／います) → kata kerja ます → kata sifat → bentuk lampau → ～たい → bentuk て → bentuk biasa → perbandingan & perubahan → saran & kewajiban → memberi/menerima → kutipan → pengandaian → bentuk potensial → kehendak → pasif → perintah. Setiap pola hanya muncul sekali, di bab yang temanya cocok.',
     '- **Kosakata** dipindah ke bab yang temanya cocok (keluarga, tubuh, warna, cuaca, waktu, kendaraan, harga dikumpulkan). Kata dasar masuk bab awal; kata yang lebih sulit dengan tema yang sama masuk bab lanjutan supaya bab awal tidak terlalu berat.',
     '- **Kanji** masuk ke bab tempat kosakata yang memakai kanji itu pertama kali muncul.', '',
     '## Daftar bab', '', '| Bab | Tema | Bunpou | Kosakata | Kanji |', '|---|---|---|---|---|']
cur = None
for b in out:
    if b['tahap'] != cur:
        cur = b['tahap']; L.append(f'| | **{cur}** | | | |')
    L.append(f"| {b['bab']} | {b['judul']}（{b['judul_jp']}） | {len(b['bunpou'])} | {len(b['kosakata'])} | {len(b['kanji'])} |")
for b in out:
    L += ['', f"## Bab {b['bab']}. {b['judul']}（{b['judul_jp']}）", '', f"*{b['tahap']}*", '', f"**Target:** {b['tujuan']}", '', '**Bunpou:**']
    L += [f"{n}. {strip(x['pola'])} — {x['arti']}" for n, x in enumerate(b['bunpou'], 1)]
    L += ['', '**Kanji:** ' + ('、'.join(x['k'] for x in b['kanji']) or '–'), '', f"**Kosakata ({len(b['kosakata'])}):**"]
    for j in ORD:
        ws = [w for w in b['kosakata'] if w['jenis'] == j]
        if ws: L.append(f"- *{NAMA[j]}* ({len(ws)}): " + '、'.join(w['kata'] for w in ws))
open(os.path.join(D, 'KURIKULUM-50.md'), 'w').write('\n'.join(L) + '\n')
print('ok', sum(len(b['kosakata']) for b in out), sum(len(b['bunpou']) for b in out), sum(len(b['kanji']) for b in out))
for b in out: print(b['bab'], len(b['bunpou']), len(b['kosakata']), len(b['kanji']), b['judul'])
