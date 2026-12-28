"""Original footage for the site, built entirely in code.

  blender -b -P blender/scenes.py -- <scene> <mode> <outdir> [width] [samples]

mode: still | clay | wire | anim | test
"""
import bpy, math, random, sys, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
NAME, MODE, OUT = argv[0], argv[1], argv[2]
WIDTH = int(argv[3]) if len(argv) > 3 else 1280
SAMPLES = int(argv[4]) if len(argv) > 4 else 40
TEX = os.path.join(os.path.dirname(os.path.abspath(__file__)), "textures")
TAU = math.tau

bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene


def hexc(h, a=1.0):
    h = h.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c] + [a]


def mat(name, color="#808080", **kw):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = hexc(color)
    for k, v in kw.items():
        key = k.replace("_", " ").title().replace("Ior", "IOR")
        b.inputs[key].default_value = hexc(v) if isinstance(v, str) else v
    return m


def emit(name, color, strength):
    return mat(name, "#000000", emission_color=color, emission_strength=strength)


def ramp_emit(name, stops, strength, axis="Z"):
    """Emission with a vertical gradient in object space."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    e = nt.nodes.new("ShaderNodeEmission")
    r = nt.nodes.new("ShaderNodeValToRGB")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    nt.links.new(sep.outputs[axis], r.inputs[0])
    nt.links.new(r.outputs[0], e.inputs[0])
    nt.links.new(e.outputs[0], out.inputs[0])
    els = r.color_ramp.elements
    while len(els) > 1:
        els.remove(els[-1])
    els[0].position, els[0].color = stops[0][0], hexc(stops[0][1])
    for p, c in stops[1:]:
        els.new(p).color = hexc(c)
    e.inputs[1].default_value = strength
    return m, e


def image_mat(name, file, strength=1.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    t = nt.nodes.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(os.path.join(TEX, file))
    t.extension = "EXTEND"
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    b.inputs["Roughness"].default_value = .12
    b.inputs["Emission Strength"].default_value = strength
    nt.links.new(t.outputs[0], b.inputs["Emission Color"])
    return m


def smooth(o, m=None):
    for p in o.data.polygons:
        p.use_smooth = True
    if m:
        o.data.materials.append(m)
    return o


def cube(loc, size, m, bevel=0.0, seg=6):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments = bevel, seg
        smooth(o)
    o.data.materials.append(m)
    return o


def ball(loc, r, m, seg=64):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    return smooth(bpy.context.object, m)


def cyl(loc, r, h, m, bevel=0.0, verts=128, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(radius=r, depth=h, location=loc, vertices=verts, rotation=rot)
    o = bpy.context.object
    if bevel:
        b = o.modifiers.new("b", "BEVEL")
        b.width, b.segments, b.limit_method = bevel, 6, "ANGLE"
        smooth(o)
    o.data.materials.append(m)
    return o


def torus(loc, R, r, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=160,
                                     minor_segments=64, location=loc, rotation=rot)
    return smooth(bpy.context.object, m)


def plane(loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = (size[0], size[1], 1)
    o.data.materials.append(m)
    return o


def area(loc, target, size, color, power, sy=None):
    d = bpy.data.lights.new("a", "AREA")
    d.energy, d.color, d.size = power, hexc(color)[:3], size
    if sy:
        d.shape, d.size_y = "RECTANGLE", sy
    o = bpy.data.objects.new("a", d)
    S.collection.objects.link(o)
    o.location = loc
    aim(o, target)
    return o


def aim(o, t):
    o.rotation_euler = (Vector(t) - Vector(o.location)).to_track_quat("-Z", "Y").to_euler()


def camera(loc, target, lens=50, fstop=None, focus=None):
    d = bpy.data.cameras.new("c")
    d.lens = lens
    o = bpy.data.objects.new("c", d)
    S.collection.objects.link(o)
    o.location = loc
    aim(o, target)
    if fstop:
        d.dof.use_dof = True
        d.dof.aperture_fstop = fstop
        d.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
    S.camera = o
    return o


def world(color, strength=1.0):
    w = bpy.data.worlds.new("w")
    S.world = w
    w.use_nodes = True
    bg = w.node_tree.nodes.get("Background")
    bg.inputs[0].default_value = hexc(color)
    bg.inputs[1].default_value = strength
    return w


def backdrop(m, y=6, r=3):
    """Seamless studio sweep."""
    vs, fs, n = [], [], 24
    prof = [(-14, 0)] + [(y - r + r * math.sin(a), r - r * math.cos(a)) for a in
                         [i / n * math.pi / 2 for i in range(n + 1)]] + [(y, 18)]
    for (py, pz) in prof:
        vs += [(-24, py, pz), (24, py, pz)]
    for i in range(len(prof) - 1):
        fs.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    me = bpy.data.meshes.new("bd")
    me.from_pydata(vs, [], fs)
    o = bpy.data.objects.new("bd", me)
    S.collection.objects.link(o)
    return smooth(o, m)


def rounded_panel(w, h, r, m, loc=(0, 0, 0), depth=.0):
    """Flat rounded rectangle facing -Y with 0..1 UVs."""
    pts = []
    for cx, cz, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90),
                       (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        for i in range(13):
            a = math.radians(a0 + i / 12 * 90)
            pts.append((cx + r * math.cos(a), cz + r * math.sin(a)))
    me = bpy.data.meshes.new("p")
    me.from_pydata([(x, 0, z) for x, z in pts], [], [tuple(range(len(pts)))])
    uv = me.uv_layers.new()
    for l in me.loops:
        x, z = pts[l.vertex_index]
        uv.data[l.index].uv = (x / w + .5, z / h + .5)
    o = bpy.data.objects.new("p", me)
    S.collection.objects.link(o)
    o.location = loc
    o.data.materials.append(m)
    if me.polygons[0].normal.y > 0:
        me.flip_normals()
    return o


def group(objs, loc=(0, 0, 0), rot=(0, 0, 0)):
    e = bpy.data.objects.new("g", None)
    S.collection.objects.link(e)
    for o in objs:
        o.parent = e
    e.location, e.rotation_euler = loc, rot
    return e


# ---------------------------------------------------------------- scenes
# Each returns (update(t) with t in 0..1 looping, still_t, aspect)

def lamp(product=False):
    glow, e = ramp_emit("sun", [(0, "#3a1470"), (.28, "#c2246f"), (.55, "#ff5a2a"), (.85, "#ffb347"), (1, "#ffe0a3")], 3)
    walnut = mat("walnut", "#3b2114", roughness=.38, coat_weight=.3)
    brass = mat("brass", "#c99652", metallic=1.0, roughness=.22)
    disc = cyl((0, 0, 1.52), 1.18, .16, glow, .05, 160, (math.pi / 2, 0, 0))
    # gradient runs up the disc: generated coords follow local axes, so bake rotation
    bpy.context.view_layer.objects.active = disc
    disc.select_set(True)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    torus((0, 0, 1.52), 1.2, .035, brass, (math.pi / 2, 0, 0))
    cube((0, 0, .17), (1.5, .62, .34), walnut, .06)
    ball((.55, -.32, .19), .045, brass, 32)
    if product:
        backdrop(mat("bd", "#d9805f", roughness=.9), 4.5, 3)
        world("#ffb59a", .25)
        area((-4, -4, 6), (0, 0, 1), 3, "#ffe3cf", 520)
        area((4, -2, 3), (0, 0, 1), 1.5, "#ff7aa8", 160)
        camera((1.5, -7.4, 1.9), (0, 0, 1.22), 58)
        e.inputs[1].default_value = 1.6
        return lambda t: None, 0, 4 / 5
    table = mat("table", "#17100d", roughness=.22, coat_weight=.5)
    cube((0, 0, -.1), (14, 6, .2), table)
    wall = mat("wall", "#4b4150", roughness=.95)
    plane((0, 1.7, 3), (20, 12), wall, (math.pi / 2, 0, 0))
    # quiet set dressing
    cyl((-2.5, .4, .55), .3, 1.1, mat("vase", "#22202b", roughness=.5), .05)
    for i, (h, c) in enumerate(((.12, "#5d3a4a"), (.09, "#2d3350"), (.14, "#7a5a46"))):
        cube((2.35, .2, .06 + i * .125), (1.1 - i * .1, .8, h), mat("b%d" % i, c, roughness=.8), .01)
    world("#0b0a18", .5)
    win = area((-6, -2, 4), (0, 1, 1), 1.6, "#7a6cff", 210, 3)
    spill = area((0, .9, 1.6), (0, 3, 1.7), 1.6, "#ff5a30", 0)
    front = area((0, -1.6, 3.4), (0, -.6, 0), 1.4, "#ff7a4a", 0)
    cam = camera((0, -8, 1.6), (0, 0, 1.32), 33, 1.6, (0, 0, 1.5))

    def up(t):
        k = .5 - .5 * math.cos(TAU * t)
        e.inputs[1].default_value = .03 + 2.3 * k ** 1.6
        spill.data.energy = 420 * k ** 1.6
        front.data.energy = 150 * k ** 1.6
        cam.location = (.9 * math.sin(TAU * t), -8 + .5 * k, 1.6)
        aim(cam, (0, 0, 1.32))
    return up, .5, 2.39


def nocturne():
    glass = mat("glass", "#ffffff", roughness=.0, transmission_weight=1.0, ior=1.45)
    juice = mat("juice", "#ff4f9e", roughness=.0, transmission_weight=1.0, ior=1.34)
    chrome = mat("chrome", "#f2ecff", metallic=1.0, roughness=.06)
    body = cube((0, 0, 1.12), (1.7, .72, 2.1), glass, .2, 10)
    inner = cube((0, 0, .98), (1.42, .46, 1.55), juice, .13, 8)
    cyl((0, 0, 2.27), .24, .24, chrome, .03)
    cap = ball((0, 0, 2.72), .42, chrome, 96)
    # crescent label
    A = [math.radians(a) for a in range(50, 311, 4)]
    outer = [(.3 * math.cos(a), .3 * math.sin(a)) for a in A]
    c0 = outer[0][0]
    k = [(c0 + (x - c0) * .42, z) for x, z in outer]
    q = len(A)
    me = bpy.data.meshes.new("moon")
    me.from_pydata([(x, 0, z) for x, z in outer + k], [], [(i, i + 1, q + i + 1, q + i) for i in range(q - 1)])
    mo = bpy.data.objects.new("moon", me); S.collection.objects.link(mo)
    mo.location = (.06, -.375, 1.12)
    me.materials.append(emit("pearl", "#ffe9dc", 1.1))
    # black water
    water = mat("water", "#040308", roughness=.03, metallic=.0, coat_weight=1.0)
    nt = water.node_tree
    n = nt.nodes.new("ShaderNodeTexWave")
    n.wave_type, n.rings_direction = "RINGS", "SPHERICAL"
    n.inputs["Scale"].default_value = 1.15
    n.inputs["Distortion"].default_value = .6
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(tc.outputs["Object"], n.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = .22
    bump.inputs["Distance"].default_value = .12
    nt.links.new(n.outputs[1], bump.inputs["Height"])
    bs = nt.nodes["Principled BSDF"]
    nt.links.new(bump.outputs[0], bs.inputs["Normal"])
    nt.links.new(bump.outputs[0], bs.inputs["Coat Normal"])
    bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, .02))
    bpy.context.object.data.materials.append(water)
    disc, de = ramp_emit("halo", [(0, "#2a0f5e"), (.45, "#b01a78"), (.75, "#ff4d7d"), (1, "#ffb08a")], 1.25)
    d = cyl((0, 5, 2.4), 2.7, .05, disc, 0, 160)
    d.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.view_layer.objects.active = d
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    world("#0a0614", .6)
    key = area((-3, -3, 4), (0, 0, 1.4), .5, "#ffffff", 260, 4)
    area((5.8, 2.2, 2.4), (0, 0, 1.3), .5, "#8b5cff", 700, 4)
    cam = camera((0, -8, 1.8), (0, 0, 1.55), 40, 2.0, (0, -.3, 1.5))

    def up(t):
        n.inputs["Phase Offset"].default_value = -TAU * 2 * t
        key.location = (-3.4 * math.cos(TAU * t), -3.2, 3.6)
        aim(key, (0, 0, 1.4))
        cam.location = (1.1 * math.sin(TAU * t), -8, 1.8)
        aim(cam, (0, 0, 1.55))
    return up, .12, 16 / 9


def soft_machine():
    cols = ["#ff3d7f", "#ff6a3d", "#ffb03a", "#f7e8d0", "#b79bff", "#7b4dff", "#ff5fb0"]
    rings = []
    for i in range(7):
        m = mat("r%d" % i, cols[i], roughness=.28, coat_weight=1.0, coat_roughness=.05, subsurface_weight=.15)
        rings.append(torus((0, 0, .5 + i * .72), 1.3, .43, m))
    top = ball((0, 0, 5.9), .62, mat("chrome", "#ffffff", metallic=1.0, roughness=.05), 96)
    backdrop(mat("bd", "#ff8f78", roughness=.95), 6, 4)
    world("#ffc0b0", .45)
    area((-5, -5, 9), (0, 0, 2.5), 4, "#fff1e6", 1300)
    area((6, -3, 4), (0, 0, 2.5), 2, "#a06bff", 520)
    area((0, -7, 1), (0, 0, 2), 2, "#ff4d6d", 120)
    camera((0, -13, 5.2), (0, 0, 3.05), 34)

    def up(t):
        z = 0.0
        for i, r in enumerate(rings):
            p = TAU * (t - i / 7)
            s = 1 + .26 * math.sin(p)
            h = 1 - .22 * math.sin(p)
            r.scale = (s, s, h)
            r.location = (.34 * math.sin(p + 1), .2 * math.cos(p), z + .43 * h)
            z += .74 * h
            r.rotation_euler = (.12 * math.sin(p), .12 * math.cos(p), 0)
        top.location = (.3 * math.sin(TAU * t + .4), 0, z + .52 + .22 * max(0, math.sin(TAU * t)))
    return up, .3, 16 / 9


def after_hours():
    rnd = random.Random(11)
    P = 24.0  # the city repeats every P metres, so a flight of P loops cleanly

    def facade(name, a, b, dens, fog="#2a1046"):
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        N, L = nt.nodes, nt.links
        bs = N["Principled BSDF"]
        bs.inputs["Base Color"].default_value = hexc("#07070c")
        bs.inputs["Roughness"].default_value = .25
        geo = N.new("ShaderNodeNewGeometry")
        sep = N.new("ShaderNodeSeparateXYZ")
        L.new(geo.outputs["Position"], sep.inputs[0])
        add = N.new("ShaderNodeMath"); add.operation = "ADD"
        L.new(sep.outputs[0], add.inputs[0]); L.new(sep.outputs[1], add.inputs[1])
        com = N.new("ShaderNodeCombineXYZ")
        L.new(add.outputs[0], com.inputs[0]); L.new(sep.outputs[2], com.inputs[1])
        br = N.new("ShaderNodeTexBrick")
        br.offset = 0
        br.inputs["Scale"].default_value = 1.0
        br.inputs["Mortar Size"].default_value = .09
        br.inputs["Brick Width"].default_value = .8
        br.inputs["Row Height"].default_value = .5
        br.inputs["Color1"].default_value = (0, 0, 0, 1)
        br.inputs["Color2"].default_value = (1, 1, 1, 1)
        br.inputs["Mortar"].default_value = (0, 0, 0, 1)
        L.new(com.outputs[0], br.inputs["Vector"])
        cr = N.new("ShaderNodeValToRGB")
        cr.color_ramp.elements[0].position = 1 - dens
        cr.color_ramp.elements[0].color = (0, 0, 0, 1)
        cr.color_ramp.elements[1].position = 1
        cr.color_ramp.elements[1].color = hexc(a)
        cr.color_ramp.elements.new(1 - dens * .45).color = hexc(b)
        L.new(br.outputs[0], cr.inputs[0])
        L.new(cr.outputs[0], bs.inputs["Emission Color"])
        bs.inputs["Emission Strength"].default_value = 2.6
        fogify(m, fog)
        return m

    def fogify(m, fog, near=12, far=95):
        nt = m.node_tree
        N, L = nt.nodes, nt.links
        out = next(n for n in N if n.type == "OUTPUT_MATERIAL")
        src = out.inputs[0].links[0].from_socket
        cd = N.new("ShaderNodeCameraData")
        mr = N.new("ShaderNodeMapRange")
        mr.inputs[1].default_value, mr.inputs[2].default_value = near, far
        L.new(cd.outputs["View Distance"], mr.inputs[0])
        e = N.new("ShaderNodeEmission")
        e.inputs[0].default_value = hexc(fog)
        e.inputs[1].default_value = 1.0
        mx = N.new("ShaderNodeMixShader")
        L.new(mr.outputs[0], mx.inputs[0]); L.new(src, mx.inputs[1]); L.new(e.outputs[0], mx.inputs[2])
        L.new(mx.outputs[0], out.inputs[0])

    F = [facade("f0", "#ffd9a0", "#ff7a45", .34), facade("f1", "#ff8fd0", "#c22a86", .3),
         facade("f2", "#bfa8ff", "#5b34c9", .32), facade("f3", "#ffe9c9", "#e08a3a", .22)]
    signs = [emit("s%d" % i, c, 9) for i, c in enumerate(("#ff2f86", "#8b5cff", "#ff7a2f", "#38dcff"))]
    for s in signs:
        fogify(s, "#2a1046", 20, 110)
    plan = []
    for side in (-1, 1):
        for col in range(3):
            y = 0
            while y < P - .1:
                d = rnd.choice((4, 6, 8))
                d = min(d, P - y)
                h = rnd.uniform(6, 13) + col * rnd.uniform(4, 9)
                plan.append((side * (6.4 + col * 6.6 + rnd.uniform(0, .8)), y + d / 2, 5.4, d - .5, h,
                             rnd.randrange(4), rnd.random(), rnd.randrange(4)))
                y += d
    for k in range(-1, 6):
        for (x, y, w, d, h, f, sg, sc) in plan:
            cube((x, y + k * P, h / 2), (w, d, h), F[f])
            if abs(x) < 8 and sg > .3:
                s = 1 if x > 0 else -1
                if sg > .65:
                    cube((x - s * (w / 2 + .5), y + k * P, 3.2 + sg * 2.6), (.75, .12, 2.6), signs[sc], .04)
                else:
                    cube((x - s * (w / 2 + .06), y + k * P, 2.1), (.1, d * .7, .22), signs[sc])
    road = mat("road", "#08070d", roughness=.16, coat_weight=1.0, coat_roughness=.04)
    nt = road.node_tree
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.4
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .06
    nt.links.new(nz.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], nt.nodes["Principled BSDF"].inputs["Normal"])
    fogify(road, "#2a1046", 14, 100)
    plane((0, 50, 0), (90, 260), road)
    tail, head = emit("tail", "#ff2030", 30), emit("head", "#fff0d8", 26)
    cars = []
    for k in range(-1, 6):
        for lane, m, yo, dr in ((-1.5, tail, 3, 1), (-2.4, tail, 15, 1), (1.6, head, 9, -1), (2.5, head, 20, -1)):
            for dx in (-.33, .33):
                cars.append((cube((lane + dx, 0, .42), (.2, .5, .07), m, .02, 3), yo + k * P, dr))
    world("#2a1046", 1.0)
    cam = camera((0, 0, 1.7), (0, 40, 3), 30)

    def up(t):
        cam.location = (.5 * math.sin(TAU * t), P * t, 1.75 + .15 * math.cos(TAU * t))
        cam.rotation_euler = (math.radians(95), 0, math.radians(1.2) * math.sin(TAU * t))
        for o, y, dr in cars:
            o.location.y = y + (P * 2 * t if dr > 0 else -P * t)
    return up, .3, 2.0


def switchboard():
    blue = "#3f3a8f"
    backdrop(mat("bd", "#5a49d6", roughness=.9), 9, 5)
    glass = mat("tube", "#e9e4ff", roughness=.02, transmission_weight=1.0, ior=1.12)
    dark = mat("dark", "#15122b", roughness=.35, coat_weight=.6)
    white = mat("white", "#f3efff", roughness=.35, coat_weight=.5)
    pk = mat("pk", "#ff3d9a", roughness=.3, coat_weight=.6)
    ye = mat("ye", "#ffb23e", roughness=.3, coat_weight=.6)
    nodes = [(-4.6, .2, 1.0, white, 1.5), (-1.6, 1.9, 1.0, pk, 1.25), (-1.4, -1.7, .8, ye, 1.1),
             (1.6, .1, 1.35, dark, 2.1), (4.9, 1.8, 1.0, white, 1.3), (4.9, -1.6, .85, pk, 1.15)]
    for x, y, z, m, s in nodes:
        cube((x, y, s / 2), (s, s, s), m, .24, 8)
        cyl((x, y, s + .05), s * .27, .1, dark if m != dark else white, .03)
    eye = emit("eye", "#c9b3ff", 7)
    ring = torus((1.6, .1, 2.17), .56, .06, eye)
    paths = [[(-4.6, .2, .9), (-3.2, .6, 2.6), (-1.6, 1.9, .8)], [(-4.6, .2, .7), (-3.4, -1.6, 1.9), (-1.4, -1.7, .7)],
             [(-1.6, 1.9, .8), (0, 1.9, 2.7), (1.6, .1, 1.1)], [(-1.4, -1.7, .7), (.2, -2.1, 2.1), (1.6, .1, .8)],
             [(1.6, .1, 1.1), (3.3, 1.6, 3.0), (4.9, 1.8, .8)], [(1.6, .1, .8), (3.4, -1.7, 2.3), (4.9, -1.6, .7)]]

    def bez(p, t):
        a, b, c = map(Vector, p)
        b = b * 2 - (a + c) / 2  # pass through the middle point
        return a * (1 - t) ** 2 + b * 2 * t * (1 - t) + c * t * t
    balls = []
    for i, p in enumerate(paths):
        cu = bpy.data.curves.new("t", "CURVE")
        cu.dimensions, cu.bevel_depth, cu.bevel_resolution = "3D", .2, 10
        sp = cu.splines.new("POLY")
        sp.points.add(48)
        for j in range(49):
            sp.points[j].co = (*bez(p, j / 48), 1)
        o = bpy.data.objects.new("t", cu)
        S.collection.objects.link(o)
        cu.materials.append(glass)
        for q in (.22, .78):
            pass
        n = 4
        col = ("#ffd27a", "#ff7ab8", "#ffffff")[i % 3]
        bm = mat("bl%d" % i, col, roughness=.2, emission_color=col, emission_strength=1.4)
        for j in range(n):
            balls.append((ball((0, 0, 0), .135, bm, 32), p, j / n, n))
    world("#8f7dff", .5)
    area((-6, -6, 10), (0, 0, 0), 4, "#fff4ea", 1500)
    area((8, 2, 6), (0, 0, 1), 2, "#ff5fa8", 500)
    cam = camera((6.6, -13, 9.2), (.15, .1, .95), 44)

    def up(t):
        for o, p, off, n in balls:
            o.location = bez(p, (off + t * 2 / n) % 1)
        ring.scale = [1 + .07 * math.sin(TAU * 2 * t)] * 3
        cam.location = (6.6 + .7 * math.sin(TAU * t), -13, 9.2)
        aim(cam, (.15, .1, .95))
    return up, .2, 16 / 9


def device(tex, w, h, r, thick, body):
    b = cube((0, thick / 2 + .004, 0), (w + .09, thick, h + .09), body, .001)
    b.modifiers.clear()
    # rounded slab: bevel only the edges that run front to back
    bv = b.modifiers.new("b", "BEVEL"); bv.width, bv.segments = min(thick * .45, .05), 5
    me = b.data
    for v in me.vertices:
        pass
    bpy.data.objects.remove(b)
    p = rounded_panel(w + .09, h + .09, r + .045, body)
    sol = p.modifiers.new("s", "SOLIDIFY"); sol.thickness, sol.offset = thick, -1
    bv = p.modifiers.new("b", "BEVEL"); bv.width, bv.segments = min(thick * .4, .035), 4
    s = rounded_panel(w, h, r, image_mat("img" + tex, tex, 1.02 if NAME == "field" else 1.55), (0, -.006, 0))
    return group([p, s])


def tidal():
    alu = mat("alu", "#c9d6d6", metallic=1.0, roughness=.3)
    big = device("tidal.png", 6.4, 4.0, .16, .1, alu)
    big.location = (-.7, 0, 2.7)
    big.rotation_euler = (math.radians(-6), 0, math.radians(17))
    small = device("tidal-m.png", 1.36, 2.9, .2, .1, alu)
    small.location = (3.35, -1.7, 1.95)
    small.rotation_euler = (math.radians(-4), 0, math.radians(-14))
    water = mat("sea", "#0d3b3e", roughness=.08, coat_weight=1.0)
    nt = water.node_tree
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.noise_dimensions = "4D"
    nz.inputs["Scale"].default_value = .9; nz.inputs["Detail"].default_value = 3
    geo = nt.nodes.new("ShaderNodeNewGeometry")
    nt.links.new(geo.outputs["Position"], nz.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = .5; bp.inputs["Distance"].default_value = .3
    nt.links.new(nz.outputs[0], bp.inputs["Height"])
    for k in ("Normal", "Coat Normal"):
        nt.links.new(bp.outputs[0], nt.nodes["Principled BSDF"].inputs[k])
    plane((0, 10, 0), (80, 60), water)
    sky, _ = ramp_emit("sky", [(0, "#ffb48a"), (.18, "#f0796a"), (.45, "#5f6f86"), (1, "#0f3f49")], 1.1, "Y")
    plane((0, 26, 9), (90, 24), sky, (math.pi / 2, 0, 0))
    world("#2b6a70", .7)
    area((-6, -6, 7), (0, 0, 2.5), 3, "#fff0e0", 700)
    area((7, 2, 4), (0, 0, 2.5), 2, "#ff9a70", 500)
    cam = camera((0, -11, 3), (.3, 0, 2.3), 38)

    def up(t):
        nz.inputs["W"].default_value = .5 * math.sin(TAU * t)
        big.location.z = 2.75 + .09 * math.sin(TAU * t)
        small.location.z = 1.95 + .13 * math.sin(TAU * t + 2)
        cam.location = (.7 * math.sin(TAU * t), -11, 3)
        aim(cam, (.3, 0, 2.35))
    return up, .0, 16 / 9


def fieldnote():
    black = mat("ti", "#2a2630", metallic=1.0, roughness=.32)
    backdrop(mat("bd", "#cfc3f2", roughness=.95), 5, 3.4)
    ph = []
    for i, (x, y, rz) in enumerate(((-2.35, .55, 20), (0, -.4, 0), (2.35, .55, -20))):
        d = device("field%d.png" % i, 1.9, 4.1, .27, .16, black)
        d.location = (x, y, 2.5)
        d.rotation_euler = (math.radians(-4), 0, math.radians(rz))
        ph.append((d, i))
    world("#e2d8ff", .55)
    area((-5, -6, 8), (0, 0, 2.5), 4, "#ffffff", 900)
    area((6, -2, 4), (0, 0, 2.5), 2, "#b48bff", 380)
    camera((0, -12, 3.1), (0, 0, 2.4), 45)

    def up(t):
        for d, i in ph:
            d.location.z = 2.5 + .12 * math.sin(TAU * (t - i / 3))
            d.rotation_euler[0] = math.radians(-4 + 2 * math.sin(TAU * (t - i / 3)))
    return up, .0, 16 / 9


SCENES = dict(lamp=lamp, lampstill=lambda: lamp(True), nocturne=nocturne, soft=soft_machine, city=after_hours,
              switch=switchboard, tidal=tidal, field=fieldnote)
update, still_t, aspect = SCENES[NAME]()

if MODE in ("clay", "wire"):
    if MODE == "clay":
        ov = mat("clay", "#b9b4c4", roughness=.8)
    else:
        ov = bpy.data.materials.new("wire"); ov.use_nodes = True
        nt = ov.node_tree; nt.nodes.clear()
        o_, e_ = nt.nodes.new("ShaderNodeOutputMaterial"), nt.nodes.new("ShaderNodeEmission")
        w_, mx = nt.nodes.new("ShaderNodeWireframe"), nt.nodes.new("ShaderNodeMix")
        w_.use_pixel_size = True; w_.inputs[0].default_value = .7
        mx.data_type = "RGBA"
        mx.inputs[6].default_value = hexc("#0d0b18"); mx.inputs[7].default_value = hexc("#a88bff")
        nt.links.new(w_.outputs[0], mx.inputs[0]); nt.links.new(mx.outputs[2], e_.inputs[0]); nt.links.new(e_.outputs[0], o_.inputs[0])
    S.view_layers[0].material_override = ov
    if MODE == "clay":
        world("#8d86a3", .9)
        for o in S.objects:
            if o.type == "LIGHT":
                o.data.color = (1, 1, 1)
        area((-7, -8, 12), (0, 0, 1), 5, "#ffffff", 900)

r = S.render
r.engine = "CYCLES"
p = bpy.context.preferences.addons["cycles"].preferences
p.compute_device_type = "METAL"
p.get_devices()
for d in p.devices:
    d.use = d.type == "METAL"
S.cycles.device = "GPU"
S.cycles.samples = SAMPLES
S.cycles.use_denoising = True
S.cycles.max_bounces = 10
S.cycles.transmission_bounces = 10
S.cycles.sample_clamp_indirect = 6
S.cycles.caustics_reflective = S.cycles.caustics_refractive = False
r.use_persistent_data = True
r.resolution_x, r.resolution_y = WIDTH, int(round(WIDTH / aspect / 2) * 2)
S.view_settings.view_transform = "AgX"
S.view_settings.look = "AgX - Punchy"
S.view_settings.exposure = .55
if NAME == "field":  # screens must keep their own colours
    S.view_settings.view_transform = "Standard"
    S.view_settings.look = "None"
    S.view_settings.exposure = -.15
os.makedirs(OUT, exist_ok=True)


def shot(t, path):
    update(t)
    r.filepath = path
    bpy.ops.render.render(write_still=True)


if MODE == "anim":
    n = int(os.environ.get("FRAMES", 84))
    for f in range(n):
        path = f"{OUT}/{NAME}/{f:03d}.png"
        if not os.path.exists(path):
            shot(f / n, path)
else:
    shot(still_t, f"{OUT}/{NAME}-{MODE}.png")
