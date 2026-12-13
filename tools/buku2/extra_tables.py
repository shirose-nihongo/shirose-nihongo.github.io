# Tabel tambahan (lapisan "lebih detail") per nomor pola Buku 2. T(judul, header, baris, catatan)
def T(j, h, r, c=""): return {"j": j, "h": h, "r": r, "c": c}

XT = {
 # ---- 8: Kata tanya (5W1H lengkap)
 16: [
  T("5W + 1H: kata tanya utama", ["", "Kata tanya", "Arti", "Contoh tanya", "Contoh jawab"], [
    ["What", "何（なに／なん）", "apa", "これは何ですか。", "それはペンです。"],
    ["Who", "だれ（sopan: どなた）", "siapa", "あの人はだれですか。", "田中さんです。"],
    ["Where", "どこ（sopan: どちら）", "di mana／ke mana", "トイレはどこですか。", "あそこです。"],
    ["When", "いつ", "kapan", "いつ日本に来ましたか。", "去年の四月です。"],
    ["Why", "どうして／なぜ／なんで", "kenapa", "どうして遅れましたか。", "電車が止まったからです。"],
    ["How", "どう／どうやって／いかが", "bagaimana", "駅へどうやって行きますか。", "バスで行きます。"]],
    "どうして (netral)、なぜ (formal／tulisan)、なんで (santai, hindari ke atasan)、いかが (sopan dari どう)."),
  T("Kata tanya pilihan & jenis", ["Kata tanya", "Arti", "Cara pakai", "Contoh"], [
    ["どれ", "yang mana (≥3 pilihan)", "berdiri sendiri", "どれがいいですか。"],
    ["どの＋KB", "KB yang mana", "diikuti kata benda", "どの本ですか。"],
    ["どちら", "yang mana (2 pilihan)／sopan: di mana", "membandingkan 2 hal", "お茶とコーヒーと、どちらがいいですか。"],
    ["どんな＋KB", "KB seperti apa", "menanyakan sifat／jenis", "どんな部屋ですか。"],
    ["どう", "bagaimana (keadaan)", "minta pendapat／kabar", "日本の生活はどうですか。"]]),
  T("Kata tanya jumlah, waktu, dan harga", ["Kata tanya", "Menanyakan", "Contoh"], [
    ["いくつ", "jumlah benda umum／umur", "りんごはいくつありますか。"],
    ["いくら", "harga", "これはいくらですか。"],
    ["何人（なんにん）", "jumlah orang", "家族は何人ですか。"],
    ["何歳（なんさい）／おいくつ", "umur", "おいくつですか。"],
    ["何時（なんじ）／何分（なんぷん）", "jam／menit", "今、何時ですか。"],
    ["何月（なんがつ）／何日（なんにち）／何曜日", "bulan／tanggal／hari", "誕生日は何月何日ですか。"],
    ["何回／何枚／何個／何番", "frekuensi／lembar／buah／nomor", "一日に何回食べますか。"],
    ["どのくらい／どのぐらい", "lama／jarak／banyaknya", "どのくらいかかりますか。"]]),
  T("Kata tanya + か／も／でも", ["Kata tanya", "＋か (suatu…)", "＋も～ない (tidak … pun)", "＋でも (… saja)"], [
    ["何", "何か食べます (makan sesuatu)", "何も食べません (tidak makan apa pun)", "何でもいいです (apa saja boleh)"],
    ["だれ", "だれか来ます (seseorang datang)", "だれも来ません (tak seorang pun datang)", "だれでもいいです (siapa saja boleh)"],
    ["どこ", "どこか行きます (pergi ke suatu tempat)", "どこにも行きません (tidak ke mana pun)", "どこでもいいです (di mana saja boleh)"],
    ["いつ", "いつか行きたいです (suatu saat)", "いつも (selalu)／いつ～も", "いつでもいいです (kapan saja boleh)"]],
    "Jawaban ya／tidak: tanya はい／いいえ; kata tanya + か = bukan pertanyaan, melainkan \"sesuatu／seseorang\"."),
  T("Partikel yang mengikuti kata tanya", ["Pola", "Contoh", "Arti"], [
    ["だれが／何が", "だれが来ましたか。", "Siapa yang datang? (kata tanya sebagai subjek → が)"],
    ["何を", "何を食べますか。", "Makan apa?"],
    ["どこに／どこへ／どこで", "どこで買いますか。", "Beli di mana?"],
    ["だれと／だれに", "だれと行きますか。", "Pergi dengan siapa?"],
    ["いつから／いつまで／どこから", "いつまでですか。", "Sampai kapan?"],
    ["だれの／何の＋KB", "だれのかばんですか。", "Tas siapa?"]]),
  T("Menanyakan hal sopan", ["Biasa", "Sopan", "Contoh sopan"], [
    ["だれ", "どなた", "どなたですか。"], ["どこ", "どちら", "お国はどちらですか。"],
    ["何歳", "おいくつ", "おいくつですか。"], ["どう", "いかが", "お茶はいかがですか。"], ["どれ／どっち", "どちら", "どちらがいいですか。"]]),
 ],
 # ---- 9: Kata tunjuk lengkap
 37: [T("Kata tunjuk こ・そ・あ・ど (lengkap)", ["", "Benda", "Sebelum KB", "Tempat", "Arah／sopan", "Jenis", "Cara"], [
    ["こ (dekat pembicara)", "これ", "この", "ここ", "こちら", "こんな", "こう"],
    ["そ (dekat lawan bicara)", "それ", "その", "そこ", "そちら", "そんな", "そう"],
    ["あ (jauh dari keduanya)", "あれ", "あの", "あそこ", "あちら", "あんな", "ああ"],
    ["ど (tanya)", "どれ", "どの", "どこ", "どちら", "どんな", "どう"]],
    "そ juga dipakai untuk merujuk hal yang baru saja disebut lawan bicara.")],
 # ---- 20: hari & tanggal
 3: [T("Nama hari (曜日)", ["日", "月", "火", "水", "木", "金", "土"], [
    ["にち", "げつ", "か", "すい", "もく", "きん", "ど"],
    ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"],
    ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"]]),
  T("Tanggal (日) — bacaan khusus 1–10, 14, 20, 24", ["Tgl", "Bacaan", "Tgl", "Bacaan"], [
    ["1日", "ついたち", "6日", "むいか"], ["2日", "ふつか", "7日", "なのか"], ["3日", "みっか", "8日", "ようか"],
    ["4日", "よっか", "9日", "ここのか"], ["5日", "いつか", "10日", "とおか"], ["14日", "じゅうよっか", "20日", "はつか"],
    ["24日", "にじゅうよっか", "11–13, 15–19, 21–23, 25–31", "angka + にち (十一日 = じゅういちにち)"]])],
 # ---- 26: jam & menit
 73: [T("Jam (時) & menit (分)", ["Jam", "Bacaan", "Menit", "Bacaan"], [
    ["1時", "いちじ", "1分", "いっぷん"], ["2時", "にじ", "2分", "にふん"], ["3時", "さんじ", "3分", "さんぷん"],
    ["4時", "よじ", "4分", "よんぷん"], ["5時", "ごじ", "5分", "ごふん"], ["6時", "ろくじ", "6分", "ろっぷん"],
    ["7時", "しちじ", "7分", "ななふん"], ["8時", "はちじ", "8分", "はっぷん"], ["9時", "くじ", "9分", "きゅうふん"],
    ["10時", "じゅうじ", "10分", "じゅっぷん"], ["11時／12時", "じゅういちじ／じゅうにじ", "30分／半", "さんじゅっぷん／はん"]],
    "4時 = よじ (bukan よんじ), 7時 = しちじ, 9時 = くじ. ごろ = kira-kira (titik waktu), ぐらい = kira-kira (lama).")],
 # ---- 61: なります
 110: [T("Membentuk \"menjadi\" (なります)", ["Jenis kata", "Aturan", "Contoh"], [
    ["Kata sifat い", "い → く ＋ なります", "寒い → 寒くなりました (jadi dingin)"],
    ["Kata sifat な", "な dibuang → に ＋ なります", "静か → 静かになりました (jadi sepi)"],
    ["Kata benda", "KB ＋ に ＋ なります", "春になりました (sudah jadi musim semi)"],
    ["する vs なる", "なる = berubah sendiri; する = diubah seseorang", "部屋を大きくします (membesarkan kamar)"]])],
 # ---- 117: nakereba narimasen
 116: [T("Membuat ～なければなりません", ["Langkah", "Contoh"], [
    ["1. Bentuk ない", "書く → 書かない"], ["2. ない → なければ", "書かなければ"], ["3. ＋ なりません／いけません", "書かなければなりません"],
    ["Santai", "書かなきゃ／書かなくちゃ"], ["Lawan (tidak perlu)", "書かなくてもいいです"]])],
}
