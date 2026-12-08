"""Pass akhir: bunpou unik global ft01-100, partikel dikurangi. Jalankan SETELAH build.py."""
import json, os, sys, random, copy, re, collections
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'jft-bunpou'), os.path.join(ROOT, 'tools', 'jft-dokkai')]
import gen_bunpou
P = os.path.join(ROOT, 'data/jft/tryout.json'); T = json.load(open(P, encoding='utf-8'))
R = random.Random(99)
big = gen_bunpou.pool(14000, seed=20261777); R.shuffle(big)
W = {'verb': .45, 'adj': .2, 'hand': .12, 'tn': .1, 'jita': .1, 'part': .03}
byf = collections.defaultdict(list)
for x in big: byf[gen_bunpou.fam_of(x)].append(x)
def isb(q): return q.get('g') == 'bunpou'
def is_part(q): return q.get('ref', '').startswith('Bunpou ir0·7/11')
seen = set(); nrep = 0; part_cap = 1
def fresh(tags, ref_cnt):
    for _ in range(500):
        fam = R.choices(list(W), list(W.values()))[0]; L = byf[fam]
        while L:
            x = L.pop()
            if x['q'] in seen or x['tag'] in tags: continue
            return x
    raise RuntimeError('pool habis')
for p in T['paket']:
    tags = set(); pc = 0
    for i, q in enumerate(p['soal']):
        if not isb(q): continue
        bad = q['q'] in seen
        if is_part(q):
            pc += 1; bad = bad or pc > part_cap
        if bad:
            x = fresh(tags, None); y = copy.deepcopy(x); y['sec'] = q['sec']; y.pop('tag', None); y['g'] = 'bunpou'; y['pre'] = q.get('pre', 'Bunpou: pilih yang paling tepat untuk melengkapi kalimat.')
            p['soal'][i] = y; q = y; nrep += 1
        seen.add(q['q']); tags.add(q.get('ref', ''))
json.dump(T, open(P, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
print('diganti', nrep, 'bunpou unik', len(seen))
