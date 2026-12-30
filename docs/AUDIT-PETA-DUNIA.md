# Audit peta Dunia (29 Desember 2026)

| Peta | Masalah | Dikerjakan |
|---|---|---|
| Shiro Land 1–4 (taman1–4) | Rumput dan paving luas kosong, tidak ada suasana musim | Musim dingin + Natal: pohon Natal, manusia salju, kado, lampu untai, lapak tambahan |
| Harajuku | Lahan beton kosong di utara dan di samping stasiun | Deret toko belakang, plaza Natal, musim dingin |

## Kendaraan bergerak
Aktif di Kerajaan (Sendagi), Shibuya, Shinjuku, Haneda, Tokyo Tower, Asakusa, Akihabara.

## Belum dikerjakan
- Harajuku: Takeshita-dori masih berupa blok gedung, belum terasa lorong sempit. Perlu tata ulang (titik interaksi ikut berubah).
- Shiro Land: belum ada pengunjung di gambar peta.
- Shiro Land dan Harajuku sekarang hanya punya versi musim dingin. Sebelum musim semi: render ulang dengan versi musim lain (`tools/dunia-kyoto/proses.py`, `VARIAN`).

## Cara render ulang satu peta `<r>`
Dari `tools/dunia-kyoto` (butuh `pip install bpy numpy pillow scipy`):

    BENTUK=1 python3 peta.py $K <r> 8 .8
    MUSIM=dingin MALAM=0 python3 peta.py $K <r> 12 .8
    MUSIM=dingin MALAM=1 python3 peta.py $K <r> 12 .8
    python3 proses.py $K ../.. <r>

Sesudahnya: `python3 tools/peta-kartu.py`, lalu naikkan `?v=` gambar di `js/dunia.js`.

## Layar pilih tujuan dan adegan perjalanan
- Peta Tokyo nyambung: `tools/dunia-kyoto/tokyo_peta.py` (MUSIM=dingin MALAM=0 dan 1, lalu `tokyo_peta.py <folder> jadi`). Letak pin: `TITIK` di berkas itu dan `LEMBAR` di `js/dunia-awal.js`.
- Adegan naik kereta / bus: `tools/dunia-kyoto/perjalanan.py` (48 bingkai per video, lalu mode `rangkai`). Diputar oleh `js/dunia-perjalanan.js`.
