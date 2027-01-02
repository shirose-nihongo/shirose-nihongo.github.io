"""naik.py <tag>: modul js/css yang berubah dibanding origin/main diberi ?v=<tag> di semua pemakainya, berantai sampai index.html"""
import glob, os, re, subprocess, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
tag = sys.argv[1]
git = lambda *a: subprocess.run(["git", *a], capture_output=True, text=True, check=True).stdout.split("\n")
ubah = set(git("diff", "--name-only", "origin/main")) | set(git("ls-files", "-o", "--exclude-standard", "js", "css"))
antre = [f for f in ubah if re.match(r"(js|css)/(latih-aksi/)?[\w.-]+\.(js|css)$", f)]
semua = glob.glob("js/*.js") + glob.glob("js/latih-aksi/*.js") + glob.glob("*.html")
isi = {f: open(f, encoding="utf-8").read() for f in semua}
sudah = set()
while antre:
    f = antre.pop()
    if f in sudah:
        continue
    sudah.add(f)
    n = re.escape(os.path.basename(f))
    for g, s in isi.items():
        t = re.sub(r"(?<![\w-])" + n + r"\?v=\w+", os.path.basename(f) + "?v=" + tag, s)
        if t != s:
            isi[g] = t
            open(g, "w", encoding="utf-8").write(t)
            print(g, "<-", os.path.basename(f))
            if g.startswith("js/"):
                antre.append(g)
print(sorted(sudah))
