# Kurikulum 50 bab: gabungan Irodori 入門 + 初級1 + 初級2 (54 bab) jadi 50 bab bertema,
# urut dari topik paling dasar. Urutan tata bahasa tetap dijaga (pola yang dipakai
# di bab X sudah diajarkan sebelum bab X).
# Jalankan: python3 scripts/kurikulum50.py <folder irodori-rapi>
import json, re, sys, os
D = sys.argv[1] if len(sys.argv) > 1 else '.'
J = lambda f: json.load(open(os.path.join(D, 'data', f)))
strip = lambda s: re.sub(r'\[[^\]]*\]', '', s)

# (judul, judul_jp, tujuan/can-do, [sumber lv-bab])
B = [
 # ---- Tahap 1 · Pemula (A1) ----
 ("Salam, angka & ungkapan kelas", "あいさつ・数字・教室のことば", "Bisa memberi salam, menyebut angka 0–10, dan memakai ungkapan di kelas.", ["ir0-1", "ir0-2"]),
 ("Perkenalan diri", "自己紹介", "Bisa menyebut nama dan asal, serta bertanya nama/asal orang lain.", ["ir0-3"]),
 ("Keluarga", "家族", "Bisa memperkenalkan anggota keluarga, umur, dan tempat tinggal mereka.", ["ir0-4"]),
 ("Makanan kesukaan", "好きな食べ物", "Bisa bilang suka/tidak suka makanan dan menceritakan kebiasaan sarapan.", ["ir0-5"]),
 ("Memesan makanan & minuman", "注文する", "Bisa memesan di restoran/kafe dengan menyebut jumlah dan ukuran.", ["ir0-6"]),
 ("Rumah & kamar", "家・部屋", "Bisa menjelaskan ruangan dan fasilitas rumah, serta kesan tentang rumah.", ["ir0-7"]),
 ("Tempat kerja: ruangan, orang & barang", "職場の場所・人・もの", "Bisa menjelaskan fungsi ruangan dan letak orang/barang di tempat kerja.", ["ir0-8"]),
 ("Jam & kegiatan sehari-hari", "時間・一日の生活", "Bisa menyebut jam bangun/tidur dan jadwal kegiatan.", ["ir0-9"]),
 ("Instruksi & meminjam di tempat kerja", "仕事の指示・借りる", "Bisa memahami instruksi kerja, mengonfirmasi, dan meminjam barang.", ["ir0-10"]),
 ("Hobi & hari libur", "趣味・休みの日", "Bisa menceritakan hobi dan seberapa sering melakukan kegiatan.", ["ir0-11"]),
 ("Acara & mengajak teman", "イベント・誘う", "Bisa memberi info acara dan mengajak/menolak ajakan.", ["ir0-12"]),
 ("Transportasi", "交通", "Bisa bertanya tujuan kendaraan, cara pergi, dan lama perjalanan.", ["ir0-13"]),
 ("Di sekitar kota", "町を歩く", "Bisa mencari tempat di sekitar, memberi tahu posisi, dan memberi kesan tentang tempat.", ["ir0-14"]),
 ("Belanja: mencari barang & harga", "買い物", "Bisa mencari barang, menanyakan harga, memberi kesan, dan membeli dalam jumlah tertentu.", ["ir0-15", "ir0-16"]),
 ("Cerita akhir pekan", "週末のこと", "Bisa menceritakan kegiatan dan kesan hari libur yang sudah lewat.", ["ir0-17"]),
 ("Keinginan & rencana wisata", "旅行・したいこと", "Bisa menyebut hal yang ingin dilakukan dan menceritakan perjalanan secara berurutan.", ["ir0-18"]),
 # ---- Tahap 2 · Dasar (A2 awal) ----
 ("Bertemu kenalan & bentuk akrab", "知り合いと話す・普通形", "Bisa ngobrol santai dengan teman memakai bentuk biasa (普通形) dan menceritakan sudah berapa lama di Jepang.", ["ir1-1"]),
 ("Hal yang disukai & kemampuan", "好きなこと・できること", "Bisa menceritakan hal yang disukai dan hal yang bisa dilakukan.", ["ir1-2"]),
 ("Musim di Jepang", "季節", "Bisa membandingkan musim dan menyebut yang paling disukai beserta alasannya.", ["ir1-3"]),
 ("Cuaca", "天気", "Bisa membicarakan cuaca dan perkiraan cuaca.", ["ir1-4"]),
 ("Kota & tempat favorit", "町・おすすめの場所", "Bisa menggambarkan kota dan merekomendasikan tempat.", ["ir1-5"]),
 ("Menunjukkan jalan", "道案内", "Bisa bertanya dan menjelaskan arah jalan.", ["ir1-6"]),
 ("Janjian & bertemu", "待ち合わせ", "Bisa membuat janji, mengusulkan tempat/waktu, dan menjelaskan keterlambatan.", ["ir1-7"]),
 ("Pengalaman & ajakan jalan-jalan", "経験・出かける", "Bisa menceritakan pengalaman dan mengatur urutan kegiatan (sebelum/sesudah).", ["ir1-8"]),
 ("Belajar bahasa Jepang", "日本語の勉強", "Bisa membicarakan cara belajar, meminta izin, dan menanyakan cara melakukan sesuatu.", ["ir1-9"]),
 ("Kursus & kegiatan komunitas", "教室・地域の活動", "Bisa mencari info kursus/kegiatan dan menawarkan bantuan.", ["ir1-10"]),
 ("Masakan, rasa & pesta makan", "料理・味・パーティー", "Bisa membandingkan pilihan makanan, menggambarkan rasa, dan memberi kesan masakan.", ["ir1-11", "ir1-12"]),
 ("Masalah alat di tempat kerja", "職場のトラブル", "Bisa melaporkan alat yang rusak dan menjelaskan cara pakai mesin.", ["ir1-13"]),
 ("Izin & kewajiban di tempat kerja", "休みの連絡・きまり", "Bisa minta izin, menjelaskan alasan, dan memahami kewajiban/aturan.", ["ir1-14"]),
 ("Sakit & ke dokter", "病気・病院", "Bisa menjelaskan gejala sakit dan memahami larangan dari dokter.", ["ir1-15"]),
 ("Tubuh & menjaga kesehatan", "体・健康", "Bisa memberi dan menerima saran kesehatan.", ["ir1-16"]),
 ("Hadiah & oleh-oleh", "プレゼント・お土産", "Bisa menceritakan memberi dan menerima barang.", ["ir1-17"]),
 ("Kabar & ucapan selamat", "ニュース・お祝い", "Bisa menyampaikan kabar dari orang lain, berpendapat, dan memberi ucapan selamat.", ["ir1-18"]),
 # ---- Tahap 3 · Dasar lanjut (A2) ----
 ("Rekan kerja baru", "新しい同僚", "Bisa memperkenalkan diri lebih rinci dan menanyakan arti kata.", ["ir2-1"]),
 ("Ciri-ciri & penampilan orang", "人の特徴", "Bisa menggambarkan ciri fisik dan sifat orang.", ["ir2-2"]),
 ("Makan di luar & menu", "外食・メニュー", "Bisa memahami menu, menyampaikan alasan, dan memesan sesuai keinginan.", ["ir2-3"]),
 ("Kuliner lokal & tata cara makan", "地元の料理・食べ方", "Bisa menanyakan rekomendasi dan memahami cara/aturan makan.", ["ir2-4"]),
 ("Wisata alam & rekomendasi", "自然・観光", "Bisa memberi dan menerima saran tempat wisata.", ["ir2-5"]),
 ("Kereta, tiket & perjalanan", "電車・きっぷ・旅行", "Bisa memahami info kereta/tiket dan menyampaikan rencana perjalanan.", ["ir2-6"]),
 ("Pengumuman lingkungan", "地域のお知らせ", "Bisa memahami pengumuman warga (latihan bencana, kerja bakti, kegiatan).", ["ir2-7"]),
 ("Festival & acara kota", "お祭り・イベント", "Bisa bertanya info acara dan lokasi stan.", ["ir2-8"]),
 ("Perayaan tahunan Jepang", "年中行事", "Bisa menjelaskan perayaan tahunan Jepang dan kampung halaman.", ["ir2-9"]),
 ("Upacara: pernikahan & duka", "冠婚葬祭", "Bisa memahami tata krama di pernikahan, menjenguk, dan pemakaman.", ["ir2-10"]),
 ("Belanja pakaian", "服の買い物", "Bisa mencoba, memilih ukuran/warna, dan menyampaikan masalah barang.", ["ir2-11"]),
 ("Alat elektronik", "電気製品", "Bisa membandingkan dan memilih alat elektronik.", ["ir2-12"]),
 ("Fasilitas umum", "公共施設", "Bisa memakai fasilitas umum (perpustakaan, gedung olahraga, pemandian) dan memahami aturannya.", ["ir2-13"]),
 ("Toko & layanan di kota", "町のお店・サービス", "Bisa memakai layanan di kota (pos, laundry, salon, toko servis) dan menjelaskan permintaan.", ["ir2-14"]),
 ("Lingkungan & sampah", "環境・ごみ", "Bisa memahami aturan buang sampah dan hemat energi.", ["ir2-15"]),
 ("Bencana & keselamatan", "災害・安全", "Bisa memahami peringatan bencana dan instruksi petugas.", ["ir2-16"]),
 ("Kemajuan diri & cita-cita", "上達・将来の夢", "Bisa menceritakan kemajuan diri selama di Jepang, rencana, dan cita-cita.", ["ir2-17", "ir2-18"]),
]
TAHAP = lambda i: ("Tahap 1 · Pemula (A1)" if i <= 16 else "Tahap 2 · Dasar (A2 awal)" if i <= 33 else "Tahap 3 · Dasar lanjut (A2)")
assert len(B) == 50
src_all = [s for b in B for s in b[3]]
assert len(src_all) == 54 and len(set(src_all)) == 54

LV = ['ir0', 'ir1', 'ir2']
KS = {lv: J(f'kosakata-{lv}.json') for lv in LV}
BP = {lv: J(f'bunpou-{lv}.json') for lv in LV}
KJ = {lv: J(f'kanji-{lv}.json') for lv in LV}
ORD = ['KK1', 'KK2', 'KK3', 'KB', 'KSい', 'KSな', 'KET', 'UNG']
key = lambda w: w['jenis'] + (str(w['grup']) if w['jenis'] == 'KK' else '')

out, md = [], []
for i, (judul, jp, tujuan, src) in enumerate(B, 1):
    bp, ks, kj = [], [], []
    for s in src:
        lv, b = s.split('-'); b = int(b)
        bp += [dict(lv=lv, no=x['no'], pola=x['pola'], arti=x['arti']) for x in BP[lv] if x['bab'] == b]
        ks += [dict(lv=lv, no=x['no'], kata=x['kata'], kana=x['kana'], arti=x['arti'], jenis=key(x)) for x in KS[lv] if x['bab'] == b]
        kj += [dict(lv=lv, no=x['no'], k=x['k'], a=x['a']) for x in KJ[lv] if x['bab'] == b]
    ks.sort(key=lambda w: ORD.index(w['jenis']))
    out.append(dict(bab=i, tahap=TAHAP(i), judul=judul, judul_jp=jp, tujuan=tujuan, sumber=src, bunpou=bp, kosakata=ks, kanji=kj))
json.dump(out, open(os.path.join(D, 'data', 'kurikulum-50.json'), 'w'), ensure_ascii=False, indent=1)

NAMA = {'KK1': 'Kata kerja grup 1', 'KK2': 'Kata kerja grup 2', 'KK3': 'Kata kerja grup 3', 'KB': 'Kata benda', 'KSい': 'Kata sifat い', 'KSな': 'Kata sifat な', 'KET': 'Keterangan', 'UNG': 'Ungkapan'}
SB = {'ir0': '入門', 'ir1': '初級1', 'ir2': '初級2'}
L = ['# Kurikulum 50 Bab (Irodori 入門 + 初級1 + 初級2)', '',
     'Tiga buku Irodori (54 bab) disusun ulang jadi **50 bab bertema**, dari topik paling dasar (salam, perkenalan, keluarga) sampai topik A2 (bencana, cita-cita). Urutan tata bahasa tetap dijaga: pola yang dipakai di suatu bab sudah diajarkan di bab sebelumnya. Kosakata, bunpou, dan kanji tiap bab diambil dari data yang sudah dirapikan (`data/kosakata-ir*`, `bunpou-ir*`, `kanji-ir*`).', '',
     '## Daftar bab', '', '| Bab | Tema | Bunpou | Kosakata | Kanji | Sumber |', '|---|---|---|---|---|---|']
cur = None
for b in out:
    if b['tahap'] != cur:
        cur = b['tahap']; L.append(f'| | **{cur}** | | | | |')
    L.append(f"| {b['bab']} | {b['judul']}（{b['judul_jp']}） | {len(b['bunpou'])} | {len(b['kosakata'])} | {len(b['kanji'])} | {', '.join(SB[s.split('-')[0]] + ' ' + s.split('-')[1] for s in b['sumber'])} |")
for b in out:
    L += ['', f"## Bab {b['bab']}. {b['judul']}（{b['judul_jp']}）", '', f"*{b['tahap']} · sumber: {', '.join(SB[s.split('-')[0]] + ' bab ' + s.split('-')[1] for s in b['sumber'])}*", '', f"**Target:** {b['tujuan']}", '', '**Bunpou:**']
    L += [f"{n}. {strip(x['pola'])} — {x['arti']}" for n, x in enumerate(b['bunpou'], 1)]
    L += ['', '**Kanji:** ' + ('、'.join(f"{x['k']}" for x in b['kanji']) or '–'), '', f"**Kosakata ({len(b['kosakata'])}):**"]
    for j in ORD:
        ws = [w for w in b['kosakata'] if w['jenis'] == j]
        if ws: L.append(f"- *{NAMA[j]}* ({len(ws)}): " + '、'.join(w['kata'] for w in ws))
open(os.path.join(D, 'KURIKULUM-50.md'), 'w').write('\n'.join(L) + '\n')
print('ok', len(out), sum(len(b['kosakata']) for b in out), sum(len(b['bunpou']) for b in out), sum(len(b['kanji']) for b in out))
