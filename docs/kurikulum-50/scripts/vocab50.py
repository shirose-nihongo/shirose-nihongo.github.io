"""Bagi seluruh kosakata ke 50 tema. Kata yang sama hanya tampil di bab pertama kemunculannya."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from tema import TEMA
R = os.path.join(os.path.dirname(__file__), '..', '..', 'irodori-rapi', 'data')
LV = ['ir0', 'ir1', 'ir2']
KS = {lv: json.load(open(os.path.join(R, f'kosakata-{lv}.json'))) for lv in LV}

# peta default: bab sumber -> bab tema
SRC = {
 'ir0': {1: 1, 2: 1, 3: 6, 4: 7, 5: 15, 6: 18, 7: 13, 8: 10, 9: 22, 10: 37, 11: 20, 12: 25, 13: 21, 14: 17, 15: 12, 16: 5, 17: 23, 18: 19},
 'ir1': {1: 33, 2: 28, 3: 31, 4: 11, 5: 16, 6: 35, 7: 25, 8: 48, 9: 44, 10: 28, 11: 36, 12: 36, 13: 41, 14: 32, 15: 29, 16: 38, 17: 34, 18: 42},
 'ir2': {1: 37, 2: 4, 3: 36, 4: 24, 5: 19, 6: 21, 7: 27, 8: 39, 9: 39, 10: 47, 11: 12, 12: 45, 13: 44, 14: 26, 15: 49, 16: 43, 17: 46, 18: 40},
}
W = lambda *xs: re.compile(r'^(' + '|'.join(xs) + r')\b', re.I)
# (nama, regex arti [hanya KB], regex kata, bab untuk ir0, bab untuk ir1/ir2 (None = pakai default))
CAT = [
 ('angka', None, r'^[\d,]+$|^[\d〜何]+(個|つ|本|枚|人|回|番|台|杯|冊)$|^(一|二|三|四|五|六|七|八|九|十|百|千|万|ゼロ|れい)$|^(ひとつ|ふたつ|みっつ|よっつ|いつつ|むっつ|ななつ|やっつ|ここのつ|とお|いくつ)$', 5, None),
 ('harga', None, r'円|^いくら', 5, None),
 ('umur', None, r'歳|才$', 9, None),
 ('hari', None, r'^[\d〜何]+(日|月)$|^[月火水木金土日]曜日$|^何曜日$|^(ついたち|ふつか|みっか|よっか|いつか|むいか|なのか|ようか|ここのか|とおか|はつか)$|誕生日', 2, 2),
 ('jam', None, r'^[\d〜何]+(時|分|時半)$|^午前$|^午後$', 22, 22),
 ('keluarga', W('ayah', 'ibu', 'kakak', 'adik', 'suami', 'istri', 'anak', 'keluarga', 'kakek', 'nenek', 'cucu', 'orang ?tua', 'paman', 'bibi', 'saudara', 'bayi', 'kerabat'), None, 7, 7),
 ('profesi', W('guru', 'dokter', 'perawat', 'karyawan', 'pegawai', 'insinyur', 'teknisi', 'koki', 'sopir', 'petani', 'nelayan', 'perusahaan', 'pabrik', 'kantor', 'sekolah', 'universitas', 'pekerjaan', 'profesi'), None, 10, None),
 ('negara', W('indonesia', 'jepang', 'negara', 'bahasa', 'filipina', 'thailand', 'vietnam', 'tiongkok', 'cina', 'korea', 'amerika', 'india', 'nepal', 'myanmar', 'kamboja', 'malaysia', 'brasil', 'inggris', 'prancis', 'jerman', 'orang (indonesia|jepang)', 'kewarganegaraan'), None, 6, None),
 ('warna', W('merah', 'biru', 'hijau', 'kuning', 'hitam', 'putih', 'cokelat', 'coklat', 'abu-abu', 'ungu', 'oranye', 'merah muda', 'pink', 'krem', 'warna'), None, 12, 12),
 ('cuaca', W('hujan', 'salju', 'cerah', 'berawan', 'mendung', 'angin', 'cuaca', 'suhu', 'derajat', 'ramalan cuaca'), None, 11, 11),
 ('musim', W('musim', 'bunga sakura', 'sakura', 'hanami', 'daun momiji', 'momiji'), None, 31, 31),
 ('hewan', W('anjing', 'kucing', 'burung', 'ikan mas', 'hewan', 'binatang', 'panda', 'monyet', 'gajah', 'kelinci', 'sapi', 'kuda', 'babi', 'ayam', 'rusa', 'beruang', 'singa', 'harimau', 'serangga', 'kura-kura', 'hamster', 'jerapah', 'ular', 'tikus'), None, 14, 14),
 ('tubuh', W('kepala', 'mata', 'hidung', 'telinga', 'mulut', 'gigi', 'leher', 'bahu', 'tangan', 'kaki', 'punggung', 'perut', 'dada', 'jari', 'pinggang', 'lengan', 'badan', 'tubuh', 'wajah', 'muka', 'lutut', 'rambut'), None, 38, 38),
 ('sakit', W('demam', 'flu', 'pilek', 'batuk', 'obat', 'apotek', 'klinik', 'rumah sakit', 'sakit', 'luka', 'alergi', 'resep', 'kartu asuransi', 'asuransi', 'termometer', 'masker'), None, 29, 29),
 ('kendaraan', W('kereta', 'bus', 'taksi', 'pesawat', 'kapal', 'shinkansen', 'stasiun', 'peron', 'gerbang tiket', 'tiket', 'kartu ic', 'jalur', 'transit', 'halte'), None, 21, 21),
 ('sampah', W('sampah', 'botol plastik', 'kaleng', 'daur ulang', 'listrik', 'ac', 'pendingin ruangan'), None, 49, 49),
 ('bencana', W('gempa', 'topan', 'tsunami', 'banjir', 'evakuasi', 'tempat evakuasi', 'kebakaran', 'bencana'), None, 43, 43),
 ('net', W('smartphone', 'ponsel', 'hp', 'internet', 'aplikasi', 'sns', 'wi-?fi', 'email', 'surel', 'kata sandi', 'situs', 'website', 'laptop', 'komputer', 'pc'), None, 46, 46),
 ('bank', W('bank', 'kantor pos', 'atm', 'rekening', 'transfer', 'tagihan', 'perangko', 'amplop', 'kartu tunai'), None, 26, 26),
 ('paket', W('paket', 'kiriman', 'kurir', 'resi'), None, 30, 30),
 ('ujian', W('ujian', 'tes', 'kursus', 'les', 'sertifikat', 'jlpt', 'jft'), None, 44, 44),
 ('barang', W('tas', 'payung', 'kunci', 'dompet', 'jam tangan', 'buku catatan', 'buku', 'pulpen', 'pena', 'pensil', 'penghapus', 'kacamata', 'sapu tangan', 'tisu', 'botol minum', 'kotak bekal', 'kamus', 'kartu nama', 'gunting', 'stapler', 'map', 'kalkulator'), None, 3, None),
]
CATRE = [(n, re.compile(ra.pattern, re.I) if ra else None, re.compile(rk) if rk else None, x, y) for n, ra, rk, x, y in CAT]

# override manual: kata -> bab
MAN = json.load(open(os.path.join(os.path.dirname(__file__), 'man.json')))
def target(lv, w):
    if w['kata'] in MAN: return MAN[w['kata']]
    j = w.get('jenis')
    for n, ra, rk, x, y in CATRE:
        if n in ('angka', 'harga', 'umur') and lv != 'ir0': continue
        hit = (rk and rk.search(w['kata'])) or (ra and j == 'KB' and ra.search(w['arti'].strip()))
        if hit:
            b = x if lv == 'ir0' else y
            if b: return b
    b = SRC[lv][w['bab']]
    return b

ORD = ['KK1', 'KK2', 'KK3', 'KB', 'KSい', 'KSな', 'KET', 'UNG']
NAMA = {'KK1': 'Kata kerja grup 1', 'KK2': 'Kata kerja grup 2', 'KK3': 'Kata kerja grup 3', 'KB': 'Kata benda', 'KSい': 'Kata sifat い', 'KSな': 'Kata sifat な', 'KET': 'Keterangan', 'UNG': 'Ungkapan'}
def jenis(w):
    j = w.get('jenis') or 'KB'
    if j == 'KK': return 'KK' + str(w.get('grup') or 1)
    return j if j in ORD else 'KB'

def norm(s):
    return re.split(r'[／（(]', s.strip())[0].strip()

def build():
    allw = []
    for lv in LV:
        for w in KS[lv]:
            allw.append((target(lv, w), LV.index(lv), w['bab'], w['no'], lv, w))
    allw.sort(key=lambda x: x[:4])
    seen = {}; vocab = {i: [] for i in range(1, 51)}; dup = 0
    for b, _, _, _, lv, w in allw:
        k = (norm(w['kata']), norm(w['kana']), jenis(w)[:2])
        if k in seen: dup += 1; continue
        seen[k] = b
        vocab[b].append(dict(kata=w['kata'], kana=w['kana'], arti=w['arti'], jenis=jenis(w), romaji=w.get('romaji', ''), masu=w.get('masu', '')))
    for i in vocab: vocab[i].sort(key=lambda w: ORD.index(w['jenis']))
    return vocab, dup

if __name__ == '__main__':
    vocab, dup = build()
    print('total', sum(map(len, vocab.values())), 'dup dibuang', dup)
    for i in range(1, 51):
        c = {j: sum(w['jenis'] == j for w in vocab[i]) for j in ORD}
        print(i, len(vocab[i]), ' '.join(f'{j}:{c[j]}' for j in ORD), TEMA[i-1][0])
    if len(sys.argv) > 1:
        for i in map(int, sys.argv[1:]):
            print('==', i, TEMA[i-1][0])
            for j in ORD:
                ws = [w for w in vocab[i] if w['jenis'] == j]
                if ws: print(' ', j, '、'.join(f"{w['kata']}({w['arti'][:14]})" for w in ws))
