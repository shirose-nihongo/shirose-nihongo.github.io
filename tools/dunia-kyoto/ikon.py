"""Ikon 3D gaya tanah liat untuk aplikasi di HP (js/dunia-hati.js). python3 ikon.py  ->  assets/dunia/ikon/<nama>.webp"""
import math
import os

import bpy
from PIL import Image

KE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../assets/dunia/ikon")
_m = {}


def bahan(c):
    if c not in _m:
        m = bpy.data.materials.new(c)
        m.use_nodes = True
        p = m.node_tree.nodes["Principled BSDF"]
        p.inputs["Base Color"].default_value = tuple((int(c[i:i + 2], 16) / 255) ** 2.2 for i in (0, 2, 4)) + (1,)
        p.inputs["Roughness"].default_value = .35
        _m[c] = m
    return _m[c]


def jadi(o, c, bev=.08):
    o.data.materials.append(bahan(c))
    if bev:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = bev, 4, "ANGLE"
    for p in o.data.polygons:
        p.use_smooth = True
    return o


def kotak(c, x, y, z, sx, sy, sz, ry=0, bev=.08):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z))
    o = bpy.context.object
    o.scale, o.rotation_euler = (sx, sy, sz), (0, math.radians(ry), 0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return jadi(o, c, bev)


def tabung(c, x, y, z, r, tebal, hadap=True, bev=.04):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=tebal, location=(x, y, z), vertices=48, rotation=(math.pi / 2, 0, 0) if hadap else (0, 0, 0))
    return jadi(bpy.context.object, c, bev)


def bola(c, x, y, z, r):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r, location=(x, y, z), segments=32, ring_count=16)
    return jadi(bpy.context.object, c, 0)


def toko():
    kotak("f4efe4", 0, .1, -.3, 2, 1, 1.3)
    kotak("e8e2d4", 0, .1, .45, 2.2, 1.2, .22)
    for i, c in enumerate(["2e9b5f", "f4efe4"] * 3):
        kotak(c, -.83 + i * .333, -.5, .2, .33, .35, .3, bev=.04)
    kotak("6cc4e8", -.45, -.42, -.45, .8, .1, .8)
    kotak("2f6fc4", .55, -.42, -.55, .5, .1, .8)
    kotak("f28c38", 0, -.45, .72, 1.3, .15, .28)


def telepon():
    kotak("2e9b5f", 0, 0, 0, .5, .5, 1.5, 40, .22)
    for s in (1, -1):
        a = math.radians(40)
        kotak("2e9b5f", s * .72 * math.sin(a) + .2 * math.cos(a), -.05, s * .72 * math.cos(a) - .2 * math.sin(a), .9, .62, .55, 40, .22)


def chat():
    kotak("3d8bfd", -.2, 0, .2, 1.8, .55, 1.35, 0, .42)
    kotak("3d8bfd", -.65, 0, -.55, .42, .4, .42, 45, .08)
    for i in range(3):
        bola("ffffff", -.65 + i * .45, -.32, .2, .15)
    kotak("ffb02e", .65, .35, -.55, 1.1, .4, .8, 0, .3)


def uang():
    kotak("8fce7f", 0, .1, 0, 2.1, .3, 1.3, -12, .1)
    tabung("f2e9c9", 0, -.1, 0, .38, .08)
    for i in range(4):
        tabung("f5bd1f", .68, -.45, -.78 + i * .16, .5, .13, False)


def buku():
    kotak("c8325a", 0, .12, 0, 1.6, .2, 2, -8)
    kotak("fdf8ea", .05, -.1, 0, 1.48, .3, 1.88, -8, .03)
    kotak("c8325a", 0, -.32, 0, 1.6, .16, 2, -8)
    kotak("fdf8ea", .05, -.43, .35, .95, .05, .5, -8, .03)
    kotak("f5bd1f", .42, -.3, -1.02, .2, .08, .45, -8, .02)


def kue():
    tabung("ffe0b5", 0, 0, -.45, 1.05, .7, False, .14)
    tabung("ef6a9a", 0, 0, -.02, 1.09, .22, False, .1)
    tabung("fff4ea", 0, 0, .35, .72, .5, False, .12)
    for x in (-.35, 0, .35):
        kotak("3d8bfd", x, 0, .85, .1, .1, .5, bev=.03)
        bola("ffb02e", x, 0, 1.22, .12)


def render(nama, buat):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _m.clear()
    buat()
    sc = bpy.context.scene
    cam = bpy.data.objects.new("k", bpy.data.cameras.new("k"))
    cam.data.type, cam.data.ortho_scale = "ORTHO", 3.0
    d, a, e = 10, math.radians(20), math.radians(22)
    cam.location = (d * math.sin(a) * math.cos(e), -d * math.cos(a) * math.cos(e), d * math.sin(e))
    cam.rotation_euler = (math.pi / 2 - e, 0, a)
    sc.collection.objects.link(cam)
    sc.camera = cam
    sun = bpy.data.objects.new("s", bpy.data.lights.new("s", "SUN"))
    sun.data.energy, sun.data.angle, sun.data.color = 3.2, .35, (1, .94, .86)
    sun.rotation_euler = (math.radians(42), math.radians(-30), 0)
    sc.collection.objects.link(sun)
    w = bpy.data.worlds.new("w")
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Color"].default_value = (.7, .76, 1, 1)
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = .75
    sc.world = w
    sc.render.engine = "CYCLES"
    sc.cycles.samples = 64
    sc.view_settings.view_transform = "Standard"
    sc.render.film_transparent = True
    sc.render.resolution_x = sc.render.resolution_y = 256
    png = os.path.join(KE, nama + ".png")
    sc.render.filepath = png
    bpy.ops.render.render(write_still=True)
    Image.open(png).save(os.path.join(KE, nama + ".webp"), quality=90, method=6)
    os.remove(png)


os.makedirs(KE, exist_ok=True)
for f in (toko, telepon, chat, uang, buku, kue):
    render(f.__name__, f)
