"""Render satu scene.
blender -b -P render.py -- <akihabara|asakusa> [--still 10,80,150] [--scale 35] [--samples 24] [--range 1-54] [--out folder] [--threads N]"""
import argparse
import importlib
import os
import sys
import time

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True

ap = argparse.ArgumentParser()
ap.add_argument("scene")
ap.add_argument("--still")
ap.add_argument("--range")
ap.add_argument("--scale", type=int, default=100)
ap.add_argument("--samples", type=int, default=12)
ap.add_argument("--threads", type=int, default=0)
ap.add_argument("--out", default=os.path.join(HERE, "..", "out"))
a = ap.parse_args(sys.argv[sys.argv.index("--") + 1:])

t0 = time.time()
importlib.import_module(a.scene).build()
s = bpy.context.scene
# keyframe_insert memasang Bezier: ratakan supaya laju orang dan kamera tetap
for act in bpy.data.actions:
    for fc in act.layers[0].strips[0].channelbags[0].fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"
s.render.engine = "CYCLES"
c = s.cycles
c.device = "CPU"
c.samples, c.use_adaptive_sampling, c.adaptive_threshold = a.samples, True, 0.06
c.use_denoising, c.denoiser = True, "OPENIMAGEDENOISE"
c.denoising_prefilter, c.denoising_quality = "FAST", "FAST"
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 4, 2, 2, 2, 4
c.sample_clamp_indirect = 4
c.caustics_reflective = c.caustics_refractive = False
r = s.render
r.use_persistent_data = True
r.resolution_x, r.resolution_y, r.resolution_percentage = 720, 1280, a.scale
if a.threads:
    r.threads_mode, r.threads = "FIXED", a.threads
r.image_settings.file_format, r.image_settings.color_mode = "PNG", "RGB"
print(f"BANGUN {time.time() - t0:.1f}s, objek {len(s.objects)}", flush=True)

frames = [int(x) for x in a.still.split(",")] if a.still else None
if frames is None:
    lo, hi = (int(x) for x in a.range.split("-")) if a.range else (s.frame_start, s.frame_end)
    frames = range(lo, hi + 1)
os.makedirs(a.out, exist_ok=True)
for f in frames:
    path = os.path.abspath(os.path.join(a.out, f"{a.scene}-{f:04d}.png"))
    if not a.still and os.path.exists(path) and os.path.getsize(path):
        continue  # lanjutkan render yang terputus
    t = time.time()
    s.frame_set(f)
    m = [x for x in s.timeline_markers if x.camera and x.frame <= f]
    if m:
        s.camera = max(m, key=lambda x: x.frame).camera
    r.filepath = path
    bpy.ops.render.render(write_still=True)
    print(f"FRAME {f} {time.time() - t:.1f}s", flush=True)
