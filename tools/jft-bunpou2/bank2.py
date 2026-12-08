"""Ubah frames (A/B/C) → item bunpou format sama dgn gen_bunpou.mk."""
import random, re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path[:0] = [HERE, os.path.join(ROOT, 'tools', 'jft-bunpou'), os.path.join(ROOT, 'tools', 'jft-dokkai')]
import gen_bunpou
from frames_a import FA
from frames_b import FB
from frames_c import FC
ALL = FA + FB + FC
def _fmt(t, sub):
    try: return t.format(**sub)
    except KeyError: return t
def items(seed=20261501):
    R = random.Random(seed); out = []
    for fi, f in enumerate(ALL):
        ref = re.sub(r'^ir\d·\d+\s*', '', f['ref'])
        for si, sub in enumerate(f['subs']):
            q = _fmt(f['q'], sub); ok = _fmt(f['ok'], sub); ng = [(_fmt(a, sub), _fmt(b, sub)) for a, b in f['ng']]
            note = f['note'] if f['note'] != 'dummy' else ''
            if len({ok} | {a for a, _ in ng}) != 4 or q.count('（　）') < 1: continue
            if any('{' in x for x in (q, ok) + tuple(a for a, _ in ng)): continue
            n = (note + ' ' if note else '') + '→ ' + ok
            x = gen_bunpou.mk(R, gen_bunpou.F(q), (gen_bunpou.F(ok), '', 'Jawaban tepat.'),
                              [(gen_bunpou.F(a), '', b) for a, b in ng], 'Bunpou: ' + ref, gen_bunpou.F(n) if False else n, 'f:%d' % fi)
            out.append(x)
    R.shuffle(out); return out
if __name__ == '__main__':
    L = items(); print(len(L), 'items from', len(ALL), 'frames')
    for x in L[:6]: print(x['q'], x['o'], x['a'])
