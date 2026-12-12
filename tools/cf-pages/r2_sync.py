#!/usr/bin/env python3
"""Sinkron audio ke bucket R2 `shirose-audio` (disajikan di https://media.shirosenihongo.com).

Yang dikirim = file milik proyek *-audio di projects.json (sama persis dengan aturan build.py,
termasuk never_publish). Key di R2 = path di repo. Hanya file baru/berubah ukuran yang diunggah;
TIDAK ada penghapusan di R2.

Env: R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY  (opsional R2_BUCKET, default shirose-audio)
Opsi: --dry-run  (hanya hitung, tanpa kredensial)
"""
import concurrent.futures as cf
import importlib.util
import mimetypes
import os
import sys

here = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("cfbuild", os.path.join(here, "build.py"))
b = importlib.util.module_from_spec(spec)
spec.loader.exec_module(b)

files = [r for r in b.all_files() if not b.never_published(r) and b.owner(r).endswith("audio")]
print(f"file audio milik proyek *-audio: {len(files)}")
if "--dry-run" in sys.argv:
    sys.exit(0)

import boto3
from botocore.config import Config

bucket = os.environ.get("R2_BUCKET", "shirose-audio")
s3 = boto3.client(
    "s3",
    endpoint_url=f"https://{os.environ['R2_ACCOUNT_ID']}.r2.cloudflarestorage.com",
    aws_access_key_id=os.environ["R2_ACCESS_KEY_ID"],
    aws_secret_access_key=os.environ["R2_SECRET_ACCESS_KEY"],
    region_name="auto",
    config=Config(max_pool_connections=32, retries={"max_attempts": 5}),
)


def up(rel):
    path = os.path.join(b.ROOT, rel)
    size = os.path.getsize(path)
    try:
        if s3.head_object(Bucket=bucket, Key=rel)["ContentLength"] == size:
            return "skip"
    except Exception:
        pass
    ct = mimetypes.guess_type(rel)[0] or "application/octet-stream"
    s3.upload_file(path, bucket, rel, ExtraArgs={"ContentType": ct, "CacheControl": "public, max-age=2592000"})
    return "up"


res = {"up": 0, "skip": 0, "fail": 0}
with cf.ThreadPoolExecutor(24) as ex:
    futs = {ex.submit(up, r): r for r in files}
    for f in cf.as_completed(futs):
        try:
            res[f.result()] += 1
        except Exception as e:
            res["fail"] += 1
            print("GAGAL", futs[f], str(e)[:150])
print(f"selesai: diunggah={res['up']} dilewati={res['skip']} gagal={res['fail']}")
sys.exit(1 if res["fail"] else 0)
