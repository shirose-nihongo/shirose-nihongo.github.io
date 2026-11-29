#!/usr/bin/env python3
"""Tambah pola bunpou yang diajarkan di kelas tetapi belum ada di data JFT. Penjelasan & contoh tulisan sendiri. Aman diulang."""
import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
# (bab, pola, arti, penjelasan, [rumus], contoh, arti_contoh, [kk])
D = {}
D['ir1'] = [
(3,'～の中で～がいちばん～','Di antara ..., ... yang paling ...','Dipakai untuk menyebut yang nomor satu dari satu kelompok. Untuk membandingkan dua saja, pakai どちら／どっち.',['KB(kelompok) の中で + KB が いちばん + KSい／KSな','例: 果物の中で りんごがいちばん好きです'],'季節の中で、秋がいちばん好きです。','Di antara musim, saya paling suka musim gugur.',[]),
(3,'～や～など','... dan ... dan lain-lain','Menyebut beberapa contoh saja; masih ada yang lain. Berbeda dengan と yang menyebut semuanya.',['KB や KB など','例: パンや たまごなど'],'休みの日は、そうじや せんたくなどをします。','Di hari libur saya bersih-bersih, mencuci, dan lain-lain.',[]),
(3,'～とか～とか','... atau ... misalnya','Memberi contoh dengan gaya lisan. Lebih santai daripada や～など.',['KB とか KB とか','KK bentuk kamus + とか + KK bentuk kamus + とか'],'ひまな時は、映画を見るとか、散歩するとかしています。','Kalau senggang, misalnya nonton film atau jalan-jalan.',['jisho']),
(4,'～よね','..., kan?','Dipakai saat pembicara cukup yakin dan minta lawan bicara membenarkan.',['Bentuk biasa／sopan + よね','例: 寒いですよね'],'会議は3時からですよね。','Rapatnya mulai jam 3, kan?',[]),
(8,'～前に','Sebelum ...','Kata kerja sebelum 前に selalu bentuk kamus, walaupun kejadiannya sudah lewat.',['KK bentuk kamus + 前に','KB + の + 前に'],'寝る前に、薬を飲みました。','Sebelum tidur, saya minum obat.',['jisho']),
(8,'～あとで','Setelah ...','Menyatakan kegiatan dilakukan sesudah kegiatan lain. Kata kerjanya bentuk た.',['KK bentuk た + あとで','KB + の + あとで'],'仕事のあとで、いっしょに食事しませんか。','Setelah kerja, mau makan bersama?',['ta']),
(9,'～方（かた）','Cara ...','Mengubah kata kerja menjadi kata benda yang berarti cara melakukannya.',['KK bentuk ます dicoret + 方','例: 読みます → 読み方'],'この機械の使い方を教えてください。','Tolong ajari cara memakai mesin ini.',['masu']),
(10,'～とき','Saat / ketika ...','Bentuk kamus: sebelum atau saat kejadian terjadi. Bentuk た: sesudah kejadian selesai.',['KK bentuk kamus／bentuk た／bentuk ない + とき','KSい + とき / KSな + な + とき / KB + の + とき'],'日本へ来るとき、このかばんを買いました。','Saya membeli tas ini saat akan datang ke Jepang (belum tiba).',['jisho','ta','nai']),
(10,'～ましょうか','Boleh saya ... ?','Menawarkan bantuan. Berbeda dengan ませんか yang mengajak.',['KK bentuk ます dicoret + ましょうか','例: 持ちましょうか'],'重そうですね。持ちましょうか。','Kelihatannya berat. Boleh saya bawakan?',['masu']),
(11,'～と～とどちらが～','Antara ... dan ..., mana yang ... ?','Pertanyaan perbandingan dua pilihan. Dijawab dengan ～のほうが. Lisan santai: どっち.',['KB と KB と どちらが + KSい／KSな','Jawab: KB のほうが ～'],'バスと電車と、どちらが安いですか。','Bus dan kereta, mana yang lebih murah?',[]),
]
D['ir2'] = [
(1,'～という意味です','Artinya ...','Dipakai untuk menjelaskan atau menanyakan arti kata dan tanda.',['KB は ～という意味です','Tanya: ～は どういう意味ですか'],'「立入禁止」は、入ってはいけないという意味です。','"立入禁止" artinya tidak boleh masuk.',[]),
(4,'～なら','Kalau soal ...','Menanggapi topik yang disebut lawan bicara lalu memberi saran.',['KB + なら','KK bentuk kamus + なら'],'安い靴なら、駅前の店がいいですよ。','Kalau sepatu murah, toko depan stasiun bagus.',['jisho']),
(4,'～といいですよ','Sebaiknya ...','Saran ringan yang bermanfaat. Lebih lembut daripada たほうがいい.',['KK bentuk kamus + といいですよ'],'分からないときは、受付で聞くといいですよ。','Kalau tidak paham, sebaiknya tanya di resepsionis.',['jisho']),
(4,'～ないほうがいいです','Sebaiknya jangan ...','Nasihat untuk tidak melakukan sesuatu. Bentuk positifnya memakai bentuk た.',['KK bentuk ない + ほうがいいです'],'熱があるときは、おふろに入らないほうがいいです。','Saat demam sebaiknya jangan berendam.',['nai']),
(4,'～なくてもいいです','Tidak perlu ...','Menyatakan sesuatu tidak wajib. Lawan dari なければなりません.',['KK bentuk ない (い → くてもいい)','例: 行かなくてもいいです'],'あしたは制服を着なくてもいいです。','Besok tidak perlu memakai seragam.',['nai']),
(5,'～ちゃだめ／じゃだめ','Tidak boleh ... (lisan)','Bentuk santai dari てはいけない, dipakai kepada teman atau keluarga.',['KK bentuk て (て → ちゃ、で → じゃ) + だめ'],'ここに車を止めちゃだめだよ。','Tidak boleh parkir mobil di sini.',['chadame','te']),
(9,'～しか～ない','Hanya ...','Menekankan jumlah atau pilihan yang terasa sedikit. Kata kerjanya selalu negatif.',['KB／jumlah + しか + KK bentuk ない'],'財布に100円しかありません。','Di dompet cuma ada 100 yen.',['nai']),
(9,'～ながら','Sambil ...','Dua kegiatan bersamaan oleh orang yang sama. Kegiatan utama di belakang.',['KK bentuk ます dicoret + ながら + KK'],'音楽を聞きながら、料理を作ります。','Saya memasak sambil mendengarkan musik.',['masu']),
(9,'～によって','Berbeda-beda tergantung ...','Menyatakan hasil atau keadaan berubah menurut sesuatu.',['KB + によって + 違います'],'ごみの出し方は、町によって違います。','Cara membuang sampah berbeda tergantung kota.',[]),
(11,'～のを忘れる','Lupa ...','Lupa melakukan sesuatu. の mengubah kalimat kerja menjadi benda.',['KK bentuk kamus + のを忘れました'],'電気を消すのを忘れました。','Saya lupa mematikan lampu.',['jisho']),
(12,'～やすい／～にくい','Mudah ... / sulit ...','Menilai gampang atau susahnya suatu tindakan. Hasilnya berubah seperti KSい.',['KK bentuk ます dicoret + やすい／にくい'],'この地図は字が大きくて、見やすいです。','Peta ini hurufnya besar, mudah dilihat.',['masu']),
(13,'～ても／～でも','Walaupun ...','Hasil tetap terjadi meskipun ada kondisi tersebut.',['KK bentuk て + も','KSい → くても / KSな・KB + でも'],'雨が降っても、仕事は休みになりません。','Walaupun hujan, kerja tidak diliburkan.',['te']),
(15,'～まま','Tetap dalam keadaan ...','Keadaan dibiarkan tidak berubah saat melakukan hal lain, sering bernada kurang baik.',['KK bentuk た + まま','KB + の + まま'],'窓を開けたまま、出かけてしまいました。','Saya pergi dengan jendela masih terbuka.',['ta']),
(15,'～のに便利です','Praktis untuk ...','のに menyatakan kegunaan jika diikuti いい, 便利, 使う, atau 役に立つ.',['KK bentuk kamus + のに + 便利です／使います','KB + に + 便利です'],'このアプリは、電車の時間を調べるのに便利です。','Aplikasi ini praktis untuk mencari jadwal kereta.',['jisho']),
(16,'命令形（しろ・行け）','Perintah tegas','Dipakai di rambu, keadaan darurat, atau kutipan. Kasar jika diucapkan langsung ke orang biasa.',['Golongan 1: bunyi い → え (行きます → 行け)','Golongan 2: ます → ろ / します → しろ / 来ます → こい'],'地震だ！机の下に入れ！','Gempa! Masuk ke bawah meja!',['meirei']),
(16,'禁止形（～な）','Jangan ... ! (tegas)','Larangan tegas, umum di rambu dan peringatan.',['KK bentuk kamus + な'],'危ないから、ここに入るな。','Berbahaya, jangan masuk ke sini.',['kinshi','jisho']),
(16,'～かどうか','Apakah ... atau tidak','Memasukkan pertanyaan ya/tidak ke dalam kalimat lain.',['Bentuk biasa + かどうか + 分かりません／確認します','KSな・KB: tanpa だ'],'この電車がさくら駅に止まるかどうか、確認してください。','Tolong pastikan apakah kereta ini berhenti di Stasiun Sakura atau tidak.',[]),
]
tambah = {}
for lv, L in D.items():
    f = f'data/bunpou-{lv}.json'; raw = open(f, encoding='utf-8').read(); d = json.loads(raw)
    ada = {x['pola'] for x in d}; no = max(x['no'] for x in d); n = 0
    for bab, pola, arti, jelas, rumus, c, ac, kk in L:
        if pola in ada: continue
        no += 1; n += 1
        d.append({'no': no, 'pola': pola, 'kata': pola, 'kana': pola, 'arti': arti, 'penjelasan': jelas, 'rumus': rumus, 'note': '', 'contoh': c, 'arti_contoh': ac, 'bab': bab, 'kk': kk})
    if n:
        ind = 1 if raw.startswith('[\n {') else (2 if raw.startswith('[\n  ') else (0 if raw.startswith('[\n') else None))
        open(f, 'w', encoding='utf-8').write(json.dumps(d, ensure_ascii=False, indent=ind) + ('\n' if raw.endswith('\n') else ''))
    tambah[lv] = (n, len(d))
print(tambah)
