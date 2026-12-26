"""Perkakas Blender bersama untuk scene Akihabara dan Asakusa.
Satuan meter, z ke atas. Semua acakan lewat random.Random(seed) supaya tiap render sama persis."""
import math
import os
import random

import bmesh
import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
FPS = 24
FRAMES = 9 * FPS  # 9 detik per tempat, frame 1..FRAMES
FONTS = {"sans": "NotoSansJP.ttf", "pop": "DelaGothicOne.ttf", "brush": "YujiSyuku.ttf"}
_mats, _fonts = {}, {}


# ---------- scene ----------
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    _mats.clear()
    _fonts.clear()
    s = bpy.context.scene
    s.render.fps = FPS
    s.frame_start, s.frame_end = 1, FRAMES
    s.world = bpy.data.worlds.new("World")
    return s


def sky(bottom, top, strength=1.0):
    """Langit gradien sederhana: warna cakrawala ke warna puncak."""
    w = bpy.context.scene.world
    w.use_nodes = True
    nt = w.node_tree
    nt.nodes.clear()
    out, bg = nt.nodes.new("ShaderNodeOutputWorld"), nt.nodes.new("ShaderNodeBackground")
    ramp, sep, co = nt.nodes.new("ShaderNodeValToRGB"), nt.nodes.new("ShaderNodeSeparateXYZ"), nt.nodes.new("ShaderNodeTexCoord")
    ramp.color_ramp.elements[0].color, ramp.color_ramp.elements[1].color = rgba(bottom), rgba(top)
    ramp.color_ramp.elements[1].position = 0.6
    bg.inputs["Strength"].default_value = strength
    nt.links.new(co.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs["Z"], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], bg.inputs["Color"])
    nt.links.new(bg.outputs[0], out.inputs[0])


def bloom(strength=0.6, threshold=1.0, size=0.5):
    ng = bpy.data.node_groups.new("Comp", "CompositorNodeTree")
    ng.interface.new_socket("Image", in_out="OUTPUT", socket_type="NodeSocketColor")
    rl, gl, out = ng.nodes.new("CompositorNodeRLayers"), ng.nodes.new("CompositorNodeGlare"), ng.nodes.new("NodeGroupOutput")
    for name, val in (("Type", "Bloom"), ("Threshold", threshold), ("Strength", strength), ("Size", size)):
        gl.inputs[name].default_value = val
    ng.links.new(rl.outputs["Image"], gl.inputs["Image"])
    ng.links.new(gl.outputs["Image"], out.inputs[0])
    bpy.context.scene.compositing_node_group = ng


# ---------- warna dan material ----------
def rgba(c, a=1.0):
    """'#rrggbb' (sRGB) -> RGBA linear."""
    if not isinstance(c, str):
        return (*c[:3], a)
    v = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v], a)


def mat(color, rough=0.7, metal=0.0, emit=0.0, coat=0.0):
    """Material Principled, dipakai ulang bila parameternya sama. emit > 0 = menyala (neon 3..8, jendela 1..2)."""
    key = (str(color), rough, metal, emit, coat)
    if key not in _mats:
        m = bpy.data.materials.new(f"m{len(_mats)}")
        m.use_nodes = True
        b = m.node_tree.nodes["Principled BSDF"]
        b.inputs["Base Color"].default_value = rgba(color)
        b.inputs["Roughness"].default_value = rough
        b.inputs["Metallic"].default_value = metal
        b.inputs["Coat Weight"].default_value = coat
        if emit:
            b.inputs["Emission Color"].default_value = rgba(color)
            b.inputs["Emission Strength"].default_value = emit
        _mats[key] = m
    return _mats[key]


# ---------- geometri ----------
def link(ob, parent=None):
    bpy.context.scene.collection.objects.link(ob)
    if parent:
        ob.parent = parent
    return ob


def empty(loc=(0, 0, 0), rz=0.0, parent=None):
    e = bpy.data.objects.new("grup", None)
    e.location, e.rotation_euler = loc, (0, 0, rz)
    return link(e, parent)


class Build:
    """Kumpulkan banyak bentuk jadi SATU mesh dengan beberapa material: ringan dan cepat.
    b = Build(); b.box((0,0,1), (2,1,2), mat('#f00')); ob = b.done('nama')"""

    def __init__(self):
        self.bm, self.mats = bmesh.new(), []

    def _add(self, verts, m, smooth=False):
        if m not in self.mats:
            self.mats.append(m)
        i = self.mats.index(m)
        for f in {f for v in verts for f in v.link_faces}:
            f.material_index, f.smooth = i, smooth

    def box(self, center, size, m, rz=0.0, rx=0.0, ry=0.0):
        mx = Matrix.Translation(center) @ Matrix.Rotation(rz, 4, "Z") @ Matrix.Rotation(ry, 4, "Y") @ Matrix.Rotation(rx, 4, "X") @ Matrix.Diagonal((*size, 1))
        self._add(bmesh.ops.create_cube(self.bm, size=1, matrix=mx)["verts"], m)
        return self

    def cyl(self, center, r, h, m, r2=None, seg=20, axis="Z", smooth=True):
        rot = {"Z": Matrix(), "X": Matrix.Rotation(math.pi / 2, 4, "Y"), "Y": Matrix.Rotation(math.pi / 2, 4, "X")}[axis]
        g = bmesh.ops.create_cone(self.bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h, matrix=Matrix.Translation(center) @ rot.to_4x4())
        self._add(g["verts"], m, smooth)
        return self

    def ball(self, center, r, m, scale=(1, 1, 1), seg=16):
        mx = Matrix.Translation(center) @ Matrix.Diagonal((*scale, 1))
        self._add(bmesh.ops.create_uvsphere(self.bm, u_segments=seg, v_segments=max(6, seg // 2), radius=r, matrix=mx)["verts"], m, True)
        return self

    def poly(self, pts, faces, m, smooth=False):
        """Bentuk bebas: daftar titik dan daftar indeks muka (atap melengkung, dsb.)."""
        vs = [self.bm.verts.new(p) for p in pts]
        for f in faces:
            self.bm.faces.new([vs[i] for i in f])
        self._add(vs, m, smooth)
        return self

    def lathe(self, center, profile, m, seg=32):
        """Putar profil [(r, z), ...] mengelilingi sumbu z (lentera, guci, kubah)."""
        n = len(profile)
        pts = [(center[0] + r * math.cos(2 * math.pi * j / seg), center[1] + r * math.sin(2 * math.pi * j / seg), center[2] + z) for j in range(seg) for r, z in profile]
        faces = [(j * n + i, ((j + 1) % seg) * n + i, ((j + 1) % seg) * n + i + 1, j * n + i + 1) for j in range(seg) for i in range(n - 1)]
        return self.poly(pts, faces, m, True)

    def mesh(self, name="mesh"):
        me = bpy.data.meshes.new(name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        return me

    def done(self, name="benda", loc=(0, 0, 0), rz=0.0, parent=None):
        ob = bpy.data.objects.new(name, self.mesh(name))
        ob.location, ob.rotation_euler = loc, (0, 0, rz)
        return link(ob, parent)


def copies(mesh, places):
    """Banyak objek berbagi satu mesh. places = [(loc, rz, skala), ...]"""
    out = []
    for loc, rz, sc in places:
        ob = bpy.data.objects.new(mesh.name, mesh)
        ob.location, ob.rotation_euler, ob.scale = loc, (0, 0, rz), (sc, sc, sc)
        out.append(link(ob))
    return out


# ---------- huruf dan papan ----------
def font(kind):
    if kind not in _fonts:
        _fonts[kind] = bpy.data.fonts.load(os.path.join(HERE, "fonts", FONTS[kind]))
    return _fonts[kind]


def text(body, loc, w, h, m, kind="pop", rz=0.0, vertical=False, depth=0.02, parent=None, bold=0.0):
    """Huruf 3D sungguhan yang PASTI muat di kotak w x h meter, berpusat di loc.
    Menghadap -y saat rz=0 (ke arah kamera yang memandang +y); rz memutarnya.
    vertical=True: satu kolom tegak; '\\n' = kolom berikutnya di kiri. bold = penebalan tepi (meter relatif, 0..0.03)."""
    g = empty(loc, rz, parent)
    lines = body.split("\n")
    cells = []
    if vertical:
        n, cw = max(len(l) for l in lines), w / len(lines)
        ch = h / n
        for c, l in enumerate(lines):
            for i, s in enumerate(l):
                cells.append((s, (w / 2 - cw * (c + 0.5), h / 2 - ch * (i + 0.5)), cw * 0.92, ch * 0.92, s in "ー〜"))
    else:
        lh = h / len(lines)
        for i, l in enumerate(lines):
            cells.append((l, (0, h / 2 - lh * (i + 0.5)), w, lh * 0.9, False))
    made = []
    for s, (x, y), cw, ch, turn in cells:
        cu = bpy.data.curves.new("huruf", "FONT")
        cu.body, cu.font, cu.extrude, cu.offset, cu.resolution_u = s, font(kind), 0, bold, 3
        cu.align_x, cu.align_y = "CENTER", "CENTER"
        ob = bpy.data.objects.new("huruf", cu)
        link(ob, g)
        made.append((ob, cu, x, y, cw, ch, turn, len(s)))
    bpy.context.view_layer.update()
    for ob, cu, x, y, cw, ch, turn, n in made:
        bb = [Vector(v) for v in ob.bound_box]
        lo, hi = Vector((min(v.x for v in bb), min(v.y for v in bb))), Vector((max(v.x for v in bb), max(v.y for v in bb)))
        gw, gh = max(hi.x - lo.x, 1e-3), max(hi.y - lo.y, 1e-3)
        em = 0.9 if n == 1 else gh  # satu huruf: samakan ukuran em supaya 一 tidak membesar
        k = min(cw / max(gw, em), ch / max(gh, em))
        if turn:
            k = min(ch / max(gw, 0.9), cw / 0.9)
        cu.extrude = depth / k
        ob.scale = (k, k, k)
        off = (lo + hi) / 2 * k
        if turn:
            ob.rotation_euler, ob.location = (math.pi / 2, math.pi / 2, 0), (x, 0, y)
            ob.location += Vector((off.y, 0, off.x))
        else:
            ob.rotation_euler, ob.location = (math.pi / 2, 0, 0), (x - off.x, 0, y - off.y)
        cu.materials.append(m)
    return g


def sign(body, loc, w, h, bg, fg, rz=0.0, kind="pop", vertical=False, glow=0.0, fg_glow=0.0, depth=0.25, frame=None, both=False, pad=0.14, parent=None):
    """Kotak papan + huruf 3D di muka depannya (menghadap -y saat rz=0). both=True: huruf juga di belakang.
    glow = nyala latar, fg_glow = nyala huruf."""
    g = empty(loc, rz, parent)
    b = Build()
    b.box((0, 0, 0), (w, depth, h), mat(bg, 0.5, emit=glow))
    if frame:
        t = min(w, h) * 0.05
        fm = mat(frame, 0.4, emit=fg_glow)
        for sx in (-1, 1):
            b.box((sx * (w / 2 - t / 2), 0, 0), (t, depth + 0.06, h), fm)
        for sz in (-1, 1):
            b.box((0, 0, sz * (h / 2 - t / 2)), (w, depth + 0.06, t), fm)
    b.done("papan", parent=g)
    m = min(w, h) * pad
    fm = mat(fg, 0.5, emit=fg_glow)
    text(body, (0, -depth / 2 - 0.015, 0), w - 2 * m, h - 2 * m, fm, kind, 0, vertical, parent=g)
    if both:
        text(body, (0, depth / 2 + 0.015, 0), w - 2 * m, h - 2 * m, fm, kind, math.pi, vertical, parent=g)
    return g


# ---------- orang ----------
SKIN = ["#f3cfb3", "#e9bd9b", "#d7a17c", "#f7d9c4"]
HAIR = ["#1d1815", "#2b1d16", "#4a2f20", "#15151c", "#6b4630"]


def person(path, frames=(1, FRAMES), top="#3b6ea8", bottom="#2a2d3a", hair=None, skin=None, style="short", bag=None, scale=1.0, kimono=None, seed=0, face=0.0):
    """Orang chibi 3D setinggi kira-kira 1.6 m. path = [(x, y), ...] ditempuh dengan laju tetap selama `frames`.
    Satu titik = berdiri menghadap `face` (radian, 0 = ke -y, pi/2 = ke +x). style: short | long | bun | cap.
    kimono='#warna' memakai yukata dengan obi warna `top`. Jaga laju wajar: 0.9..1.5 m/detik."""
    r = random.Random(seed)
    sk, hr = mat(skin or r.choice(SKIN), 0.6), mat(hair or r.choice(HAIR), 0.45)
    cloth, low, shoe = mat(kimono or top, 0.8), mat(kimono or bottom, 0.8), mat("#22201f", 0.5)
    root = empty()
    root.scale = (scale,) * 3
    b = Build()
    b.ball((0, 0, 1.32), 0.27, sk, (1, 0.95, 0.98), 24)
    b.ball((0, 0.035, 1.37), 0.285, hr, (1.02, 0.98, 0.95), 24)
    b.box((0, -0.17, 1.45), (0.4, 0.14, 0.1), hr)
    for sx in (-1, 1):
        b.ball((sx * 0.1, -0.245, 1.29), 0.032, mat("#191516", 0.2), (0.8, 0.5, 1.35), 10)
        b.ball((sx * 0.165, -0.215, 1.22), 0.03, mat("#ee9a8c", 0.8), (1.1, 0.4, 0.6), 8)
    if style == "long":
        b.ball((0, 0.13, 1.14), 0.24, hr, (1, 0.6, 1.35), 20)
    elif style == "bun":
        b.ball((0, 0.1, 1.68), 0.12, hr, seg=16)
    elif style == "cap":
        b.ball((0, 0, 1.44), 0.295, cloth, (1.03, 1.03, 0.72), 24)
        b.box((0, -0.3, 1.45), (0.34, 0.24, 0.035), cloth)
    if kimono:
        b.cyl((0, 0, 0.58), 0.215, 0.98, cloth, 0.17, 20)
        b.cyl((0, 0, 0.8), 0.205, 0.17, mat(top, 0.7), seg=20)
        b.box((0, 0.2, 0.82), (0.26, 0.1, 0.2), mat(top, 0.7))
    else:
        b.cyl((0, 0, 0.82), 0.205, 0.5, cloth, 0.15, 20)
        b.cyl((0, 0, 0.56), 0.19, 0.12, low, 0.2, 20)
    if bag:
        b.box((0, 0.23, 0.86), (0.28, 0.17, 0.36), mat(bag, 0.7))
    b.done("badan", parent=root)
    moving = len(path) > 1
    ph = r.uniform(0, 6.28)
    for sx in (-1, 1):
        leg = Build().cyl((0, 0, -0.24), 0.07, 0.48, sk if kimono else low, 0.085, 12).box((0, -0.04, -0.5), (0.14, 0.25, 0.09), shoe).done("kaki", (sx * 0.095, 0, 0.55), parent=root)
        arm = Build().cyl((0, 0, -0.17), 0.05 if not kimono else 0.095, 0.36, cloth, 0.065, 12).ball((0, 0, -0.38), 0.06, sk, seg=10).done("tangan", (sx * 0.215, 0, 1.0), parent=root)
        arm.rotation_euler[1] = -sx * 0.16
        if moving:
            for ob, amp in ((leg, 0.28 if kimono else 0.6), (arm, -0.45)):
                d = ob.driver_add("rotation_euler", 0).driver
                d.type, d.expression = "SCRIPTED", f"{sx * amp:.3f}*sin(frame*0.46+{ph:.3f})"
    if not moving:
        root.location, root.rotation_euler = (*path[0], 0), (0, 0, face)
        return root
    seg = [math.dist(a, c) for a, c in zip(path, path[1:])]
    total, f, prev = sum(seg), frames[0], None
    for i, p in enumerate(path):
        root.location = (*p, 0)
        root.keyframe_insert("location", frame=f)
        if i < len(seg):
            q = path[i + 1]
            a = math.atan2(q[0] - p[0], -(q[1] - p[1]))
            if prev is not None:
                a = prev + (a - prev + math.pi) % (2 * math.pi) - math.pi  # putar lewat sisi terdekat
                root.rotation_euler[2] = prev
                root.keyframe_insert("rotation_euler", index=2, frame=f - 4)
            root.rotation_euler[2] = a
            root.keyframe_insert("rotation_euler", index=2, frame=f + (4 if prev is not None else 0))
            prev = a
            f += seg[i] / total * (frames[1] - frames[0])
    return root


# ---------- kamera ----------
def camera(shots):
    """shots = [dict(f=(awal, akhir), pos=(p0, p1), look=(l0, l1), lens=35 atau (l0, l1)), ...]; frame bersambung.
    Gerak lurus dan tetap di dalam shot, potongan tegas antar shot."""
    s = bpy.context.scene
    for i, sh in enumerate(shots):
        cam = bpy.data.objects.new(f"kamera{i}", bpy.data.cameras.new(f"kamera{i}"))
        cam.data.clip_end, cam.data.sensor_fit = 600, "VERTICAL"
        cam.data.sensor_height = 36
        link(cam)
        cam.rotation_mode = "QUATERNION"
        lens = sh.get("lens", 35)
        lens = lens if isinstance(lens, tuple) else (lens, lens)
        a, z = sh["f"]
        last = None
        for f in range(a, z + 1):
            k = (f - a) / max(1, z - a)
            p, l = Vector(sh["pos"][0]).lerp(Vector(sh["pos"][1]), k), Vector(sh["look"][0]).lerp(Vector(sh["look"][1]), k)
            q = (l - p).to_track_quat("-Z", "Y")
            if last:
                q.make_compatible(last)
            last = q
            cam.location, cam.rotation_quaternion, cam.data.lens = p, q, lens[0] + (lens[1] - lens[0]) * k
            cam.keyframe_insert("location", frame=f)
            cam.keyframe_insert("rotation_quaternion", frame=f)
            cam.data.keyframe_insert("lens", frame=f)
        s.timeline_markers.new(f"shot{i}", frame=a).camera = cam
        if i == 0:
            s.camera = cam
