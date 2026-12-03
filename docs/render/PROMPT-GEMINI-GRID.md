# Prompt Gemini · Hyougen bergambar (grid 2x2, 4 gambar per render)

Cara pakai: buka Gemini, tempel **satu prompt** (satu blok), tunggu hasilnya (1 gambar berisi 4 panel). Simpan sebagai `Gxx.png` sesuai judul. Kalau ada teks/huruf di gambar atau panel tidak 4 sama besar, render ulang.

Setelah semua grid ada di satu folder: `python3 tools/jft_potong.py FOLDER_GRID FOLDER_HASIL` lalu `python3 tools/jft_gambar.py FOLDER_HASIL`.

# Ronde 1 · kerjakan 2 prompt (2 render = 8 gambar) saja dulu, jangan lebih

## G171 · isi: e01, e02, e03, e04

```
Create ONE single image: a 2x2 grid of FOUR separate soft watercolor-and-ink illustrations in the style of a Japanese language textbook (Irodori). The whole image is 4:3 landscape; the four panels are exactly the same size (each 4:3) and are separated only by a thin plain white gap (about 1% of the image width), with no outer frame. Use the same art style, pastel palette and character-drawing style in all four panels, clean thin outlines. In every panel there are exactly two adult characters, clearly visible, natural poses, readable facial expressions. STRICTLY NO text, NO letters, NO numbers, NO speech bubbles, NO captions, NO logos and NO readable signs anywhere. Panels in reading order: TOP-LEFT (1): A Japanese greengrocer shop interior, a middle-aged female customer holding a small basket points at a crate of red tomatoes, a smiling male shopkeeper in an apron stands behind the vegetable display and holds up one finger. Crates of vegetables, warm daylight. TOP-RIGHT (2): A Japanese office desk scene, a young male employee leans slightly toward a female colleague seated at her desk, she is holding out a ballpoint pen toward him with a friendly smile. Laptop, notebooks, soft daylight from a window. BOTTOM-LEFT (3): A Japanese tourist spot with an old castle in the background, a young couple stands on the left holding out a smartphone toward a friendly passerby on the right who is about to take their photo. Cherry blossoms, blue sky. BOTTOM-RIGHT (4): Inside a Japanese train station ticket area, a female traveler with a small suitcase stands next to a ticket vending machine and looks at a male station staff member in uniform who points at the machine's buttons helpfully. Fare map board above (no readable text).
```

Dialog tiap panel (untuk mengecek kecocokan gambar):
- **TOP-LEFT e01** (Belanja): Pembeli bertanya harga tomat di toko sayur, penjual menjawab. — A「すみません、この トマトは いくらですか。」 / B「ひとつ 百円です。」 / A「じゃ、五つ ください。」 / B「ありがとうございます。五百円です。」
- **TOP-RIGHT e02** (Kantor): Karyawan meminjam pena dari rekan di meja kantor. — A「すみません、ペンを 貸して もらえませんか。」 / B「はい、どうぞ。」 / A「ありがとうございます。すぐ 返します。」 / B「いつでも いいですよ。」
- **BOTTOM-LEFT e03** (Wisata): Turis meminta orang lain memotret mereka di tempat wisata. — A「すみません、写真を 撮って いただけませんか。」 / B「いいですよ。ここを 押せば いいですか。」 / A「はい、お願いします。」 / B「はい、チーズ。撮れましたよ。」
- **BOTTOM-RIGHT e04** (Transportasi): Bertanya cara membeli tiket di mesin tiket stasiun. — A「すみません、新宿までの 切符は どう 買いますか。」 / B「まず ここを 押して、お金を 入れて ください。」 / A「三百円ですか。」 / B「はい、そうです。」

## G172 · isi: e05, e06, e07, e08

```
Create ONE single image: a 2x2 grid of FOUR separate soft watercolor-and-ink illustrations in the style of a Japanese language textbook (Irodori). The whole image is 4:3 landscape; the four panels are exactly the same size (each 4:3) and are separated only by a thin plain white gap (about 1% of the image width), with no outer frame. Use the same art style, pastel palette and character-drawing style in all four panels, clean thin outlines. In every panel there are exactly two adult characters, clearly visible, natural poses, readable facial expressions. STRICTLY NO text, NO letters, NO numbers, NO speech bubbles, NO captions, NO logos and NO readable signs anywhere. Panels in reading order: TOP-LEFT (1): A Japanese airport check-in counter, a young male traveler with a large suitcase on the baggage scale hands a passport to a female airline ground staff member in uniform who is smiling and reaching for it. Bright terminal interior. TOP-RIGHT (2): A small Japanese real estate agency office, a young male customer sits at a counter across from a female agent who shows him a printed floor plan sheet (no readable text) and a photo of an apartment. Brochures, a window with street view. BOTTOM-LEFT (3): Two Japanese coworkers, one man and one woman in business casual, stand near office elevators at lunchtime; the man gestures invitingly toward the exit with a smile, the woman looks pleased. Bright office lobby, lunch-hour mood. BOTTOM-RIGHT (4): A Japanese residential entrance in winter, a young man in a coat bows slightly to a smiling elderly neighbor woman in a cardigan standing at her doorway; a pine-and-bamboo New Year decoration (kadomatsu) beside the door, light snow on the ground.
```

Dialog tiap panel (untuk mengecek kecocokan gambar):
- **TOP-LEFT e05** (Bandara): Menitipkan bagasi di konter check-in bandara. — A「荷物を 預けたいんですが。」 / B「パスポートを 見せて ください。」 / A「はい、これです。」 / B「荷物は 二十キロ 以内で お願いします。」
- **TOP-RIGHT e06** (Rumah): Mencari kamar sewa di biro properti. — A「駅から 近い 部屋を 探して いるんですが。」 / B「この 部屋は 駅から 歩いて 五分です。」 / A「家賃は いくらですか。」 / B「管理費を 入れて、六万円です。」
- **BOTTOM-LEFT e07** (Sosial): Mengajak rekan makan siang bersama. — A「おなかが すきましたね。いっしょに ひるごはんを 食べませんか。」 / B「いいですね。どこに 行きますか。」 / A「駅の 前の ラーメン屋は どうですか。」 / B「いいですね。行きましょう。」
- **BOTTOM-RIGHT e08** (Tetangga): Saling mengucapkan selamat tahun baru dengan tetangga. — A「あけまして おめでとうございます。」 / B「あけまして おめでとうございます。今年も よろしく お願いします。」 / A「こちらこそ、よろしく お願いします。」 / B「寒いので、風邪に 気を つけて くださいね。」

# Ronde 2 · kerjakan 2 prompt (2 render = 8 gambar) saja dulu, jangan lebih

## G173 · isi: e09, e10, e11, e12

```
Create ONE single image: a 2x2 grid of FOUR separate soft watercolor-and-ink illustrations in the style of a Japanese language textbook (Irodori). The whole image is 4:3 landscape; the four panels are exactly the same size (each 4:3) and are separated only by a thin plain white gap (about 1% of the image width), with no outer frame. Use the same art style, pastel palette and character-drawing style in all four panels, clean thin outlines. In every panel there are exactly two adult characters, clearly visible, natural poses, readable facial expressions. STRICTLY NO text, NO letters, NO numbers, NO speech bubbles, NO captions, NO logos and NO readable signs anywhere. Panels in reading order: TOP-LEFT (1): A cozy Japanese izakaya interior in the evening, two coworkers (a man and a woman) sit at a wooden table with small dishes; the man looks at a menu while the woman politely holds up a hand to decline alcohol and points to a glass of oolong tea on another table. Warm paper lanterns. TOP-RIGHT (2): Inside a crowded Japanese commuter train, a young man in a jacket looks apologetic with one hand raised near his chest as he glances down toward a middle-aged woman's foot; the woman smiles reassuringly. Hanging straps, window with passing scenery. BOTTOM-LEFT (3): Inside a bright Japanese shopping mall, a young female shopper with a shopping bag asks a male staff member in a store uniform; he points toward an escalator on the right side with a friendly smile. Shops with blurred, text-free storefronts in the background. BOTTOM-RIGHT (4): Inside a Japanese local train or small waiting room on a warm day, a man in a shirt fans himself slightly and gestures toward a window while looking at a seated middle-aged woman who nods kindly. Sunlight through the window, curtains.
```

Dialog tiap panel (untuk mengecek kecocokan gambar):
- **TOP-LEFT e09** (Makan): Memesan minuman di izakaya bersama rekan. — A「とりあえず、ビールで いいですか。」 / B「すみません、私は お酒が 飲めないので、ウーロン茶を お願いします。」 / A「わかりました。すみません、ビールと ウーロン茶を ください。」 / B「お待たせしました。乾杯しましょう。」
- **TOP-RIGHT e10** (Kereta): Tidak sengaja menginjak kaki orang lain di kereta. — A「あっ、すみません！ 足を 踏んで しまいました。」 / B「いえ、大丈夫です。」 / A「本当に すみません。痛く ありませんか。」 / B「はい、大丈夫ですよ。気に しないで ください。」
- **BOTTOM-LEFT e11** (Belanja): Bertanya letak toilet kepada staf di pusat perbelanjaan. — A「すみません、トイレは どこですか。」 / B「エスカレーターの 右に あります。」 / A「ありがとうございます。」 / B「どういたしまして。」
- **BOTTOM-RIGHT e12** (Kereta): Minta izin membuka jendela karena udara terasa panas. — A「ちょっと 暑いですね。窓を 開けても いいですか。」 / B「ええ、どうぞ。」 / A「ありがとうございます。」 / B「いえいえ。」
