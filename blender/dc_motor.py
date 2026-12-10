"""
Educational DC Motor model for Blender (cutaway, animated, viewable from all sides)
==================================================================================

Works on Blender 4.x and 5.x.

HOW TO RUN
  1. Open Blender -> File > New > General.
  2. Go to the "Scripting" tab (top of the window).
  3. In the Text Editor click "New", paste this whole file (or Text > Open this file).
  4. Press  Alt+P  (or the  Run Script  button).
  5. Go back to the "Layout" tab, hover over the 3D view and press  Space  to play the animation.

WARNING: the script deletes everything in the current scene first, so run it in a new file.

WHAT YOU GET
  - Base, housing (with a cut-away window), two permanent magnets (N red / S blue)
  - 3-pole armature with copper coils, commutator (3 segments), two carbon brushes with springs
  - Shaft, bearings, pulley with a white marker so the rotation is easy to see
  - + / - terminals with wires to the brushes
  - English labels that always face the camera (collection "Labels")
  - The rotor spins forever and the camera orbits 360 degrees (turntable)

Everything is built from code, so you can change the numbers in SETTINGS and run again.
"""

import math

import bmesh
import bpy
from mathutils import Matrix, Vector

TAU = 2 * math.pi
D = math.radians

# ----------------------------------------------------------------------------
# SETTINGS  (change these and run the script again)
# ----------------------------------------------------------------------------
FPS = 24
ROTOR_SECONDS_PER_TURN = 4      # how fast the armature spins
ORBIT_FRAMES = 240              # frames for one full camera orbit (240 = 10 s)
CUTAWAY_DEG = 80                # size of the window cut in the housing (0 = closed)
SHOW_LABELS = True
COIL_TURNS = 6                  # turns of wire drawn on each armature pole


# ----------------------------------------------------------------------------
# Scene cleanup
# ----------------------------------------------------------------------------
def clear_scene():
    for ob in list(bpy.data.objects):
        bpy.data.objects.remove(ob, do_unlink=True)
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)
    for datablocks in (bpy.data.meshes, bpy.data.curves, bpy.data.materials,
                       bpy.data.cameras, bpy.data.lights):
        for block in list(datablocks):
            if block.users == 0:
                datablocks.remove(block)


def new_collection(name, parent=None):
    coll = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(coll)
    return coll


# ----------------------------------------------------------------------------
# Materials
# ----------------------------------------------------------------------------
def material(name, rgb, metallic=0.0, roughness=0.5, emission=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*rgb, 1.0)          # colour in Solid view
    m.metallic = metallic
    m.roughness = roughness
    try:
        m.use_nodes = True                 # needed on Blender 4.x, ignored on 5.x
    except Exception:
        pass
    bsdf = m.node_tree.nodes.get("Principled BSDF") if m.node_tree else None
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
        bsdf.inputs["Metallic"].default_value = metallic
        bsdf.inputs["Roughness"].default_value = roughness
        if emission:
            for key in ("Emission Color", "Emission"):
                if key in bsdf.inputs:
                    bsdf.inputs[key].default_value = (*rgb, 1.0)
                    break
            if "Emission Strength" in bsdf.inputs:
                bsdf.inputs["Emission Strength"].default_value = emission
    return m


# ----------------------------------------------------------------------------
# Geometry helpers (the motor axis is the X axis)
# ----------------------------------------------------------------------------
def object_from_bmesh(name, bm, coll, mat, loc=(0, 0, 0), rot=(0, 0, 0)):
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    ob = bpy.data.objects.new(name, me)
    coll.objects.link(ob)
    ob.location = loc
    ob.rotation_euler = rot
    return ob


def arc_shell(name, coll, mat, r_in, r_out, a0, a1, length, x=0.0, seg=64):
    """A tube (or part of a tube from angle a0 to a1) around the X axis."""
    bm = bmesh.new()
    full = abs((a1 - a0) - TAU) < 1e-6
    n = seg if full else seg + 1
    h = length / 2
    rings = []
    for i in range(n):
        a = a0 + (a1 - a0) * i / seg
        c, s = math.cos(a), math.sin(a)
        rings.append([bm.verts.new((xx, r * c, r * s))
                      for xx, r in ((-h, r_out), (h, r_out), (h, r_in), (-h, r_in))])
    for i in range(n if full else n - 1):
        a_ring, b_ring = rings[i], rings[(i + 1) % n]
        for k in range(4):
            f = bm.faces.new((a_ring[k], b_ring[k], b_ring[(k + 1) % 4], a_ring[(k + 1) % 4]))
            f.smooth = k in (0, 2)            # outer and inner curved faces
    if not full:
        bm.faces.new(rings[0])
        bm.faces.new(rings[-1])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return object_from_bmesh(name, bm, coll, mat, loc=(x, 0, 0))


def box(name, coll, mat, size, loc, rot=(0, 0, 0), offset=(0, 0, 0), bevel=0.0):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    bmesh.ops.translate(bm, vec=offset, verts=bm.verts)
    ob = object_from_bmesh(name, bm, coll, mat, loc=loc, rot=rot)
    if bevel:
        mod = ob.modifiers.new("Bevel", "BEVEL")
        mod.width = bevel
        mod.segments = 3
    return ob


def cylinder(name, coll, mat, radius, length, loc, axis="X", seg=64):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=seg,
                          radius1=radius, radius2=radius, depth=length)
    for f in bm.faces:
        f.smooth = len(f.verts) == 4
    if axis == "X":
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "Y"))
    elif axis == "Y":
        bmesh.ops.rotate(bm, verts=bm.verts, cent=(0, 0, 0), matrix=Matrix.Rotation(math.pi / 2, 3, "X"))
    return object_from_bmesh(name, bm, coll, mat, loc=loc)


def tube(name, coll, mat, points, radius, smooth=False):
    """A wire: a curve with a round profile following the given points."""
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions = "3D"
    cu.bevel_depth = radius
    cu.bevel_resolution = 3
    cu.use_fill_caps = True
    sp = cu.splines.new("NURBS" if smooth else "POLY")
    sp.points.add(len(points) - 1)
    for p, co in zip(sp.points, points):
        p.co = (*co, 1.0)
    if smooth:
        sp.order_u = 3
        sp.use_endpoint_u = True
        sp.resolution_u = 10
    cu.materials.append(mat)
    ob = bpy.data.objects.new(name, cu)
    coll.objects.link(ob)
    return ob


def rounded_rect(half_a, half_b, fillet, n=4):
    """Closed rounded rectangle in 2D, counter-clockwise, starting at (+half_a, 0)."""
    pts = []
    centers = [(half_a - fillet, half_b - fillet), (-half_a + fillet, half_b - fillet),
               (-half_a + fillet, -half_b + fillet), (half_a - fillet, -half_b + fillet)]
    for q, (cx, cy) in enumerate(centers):
        for i in range(n + 1):
            a = D(90 * q) + D(90) * i / n
            pts.append((cx + fillet * math.cos(a), cy + fillet * math.sin(a)))
    return pts


def spin_driver(ob, axis_index, radians_per_frame):
    """Rotate an object forever using a driver (no keyframes needed)."""
    fc = ob.driver_add("rotation_euler", axis_index)
    fc.driver.type = "SCRIPTED"
    fc.driver.expression = f"frame*{radians_per_frame:.6f}"


def empty(name, coll, loc=(0, 0, 0), size=0.5):
    ob = bpy.data.objects.new(name, None)
    ob.empty_display_type = "PLAIN_AXES"
    ob.empty_display_size = size
    ob.location = loc
    coll.objects.link(ob)
    return ob


# ----------------------------------------------------------------------------
# Build the motor
# ----------------------------------------------------------------------------
def build():
    clear_scene()
    scene = bpy.context.scene

    # Collections (like folders in the Outliner)
    root = new_collection("DC_Motor")
    c_stator = new_collection("Stator (fixed parts)", root)
    c_rotor = new_collection("Rotor (moving parts)", root)
    c_brush = new_collection("Brushes & Wiring", root)
    c_labels = new_collection("Labels", root)
    c_stage = new_collection("Camera & Lights")

    # Materials
    M = {
        "steel": material("Steel", (0.62, 0.64, 0.68), 1.0, 0.30),
        "dark_steel": material("Dark Steel", (0.18, 0.19, 0.21), 0.9, 0.40),
        "housing": material("Housing (painted)", (0.20, 0.33, 0.45), 0.3, 0.45),
        "core": material("Iron Core", (0.40, 0.42, 0.45), 0.8, 0.45),
        "copper": material("Copper", (0.85, 0.42, 0.20), 1.0, 0.25),
        "magnet_n": material("Magnet N", (0.80, 0.08, 0.08), 0.1, 0.40),
        "magnet_s": material("Magnet S", (0.08, 0.25, 0.85), 0.1, 0.40),
        "carbon": material("Carbon", (0.05, 0.05, 0.05), 0.0, 0.70),
        "wood": material("Wood Base", (0.42, 0.26, 0.14), 0.0, 0.60),
        "red": material("Red Plastic", (0.85, 0.05, 0.05), 0.0, 0.35),
        "black": material("Black Plastic", (0.02, 0.02, 0.02), 0.0, 0.35),
        "white": material("White Marker", (0.95, 0.95, 0.95), 0.0, 0.40),
        "label": material("Label", (1.0, 1.0, 1.0), 0.0, 0.50, emission=1.5),
    }

    # ---------------- Stator (does not move) ----------------
    half_cut = D(CUTAWAY_DEG) / 2
    # Housing: a tube with a window on the +Y side so you can see inside
    arc_shell("Housing", c_stator, M["housing"], 1.50, 1.68,
              half_cut, TAU - half_cut if CUTAWAY_DEG else half_cut + TAU, 2.4)
    arc_shell("End Cap (back)", c_stator, M["housing"], 0.24, 1.68,
              half_cut, TAU - half_cut if CUTAWAY_DEG else half_cut + TAU, 0.10, x=-1.25)
    arc_shell("Bearing (back)", c_stator, M["steel"], 0.10, 0.24, 0, TAU, 0.16, x=-1.25)

    # Permanent magnets: North on top, South at the bottom
    arc_shell("Magnet N", c_stator, M["magnet_n"], 1.20, 1.50, D(45), D(135), 2.0)
    arc_shell("Magnet S", c_stator, M["magnet_s"], 1.20, 1.50, D(225), D(315), 2.0)

    # Base and supports
    box("Base", c_stator, M["wood"], (5.2, 3.6, 0.2), (0, 0, -2.0), bevel=0.03)
    box("Motor Foot", c_stator, M["housing"], (2.0, 1.2, 0.35), (0, 0, -1.72))
    box("Front Support", c_stator, M["dark_steel"], (0.16, 0.30, 1.65), (2.0, 0, -1.075))
    arc_shell("Bearing (front)", c_stator, M["steel"], 0.10, 0.25, 0, TAU, 0.20, x=2.0)

    # ---------------- Rotor (spins) ----------------
    rotor = empty("Rotor", c_rotor, size=0.3)
    rotor_parts = []

    rotor_parts.append(cylinder("Shaft", c_rotor, M["steel"], 0.10, 4.6, (-0.1, 0, 0)))
    rotor_parts.append(cylinder("Armature Hub", c_rotor, M["core"], 0.30, 1.6, (0, 0, 0)))

    pole_angles = [D(90 + 120 * k) for k in range(3)]
    for k, theta in enumerate(pole_angles):
        phi = theta - D(90)            # rotates +Z onto the pole direction
        rotor_parts.append(box(f"Armature Arm {k + 1}", c_rotor, M["core"],
                               (1.6, 0.26, 0.72), (0, 0, 0), rot=(phi, 0, 0),
                               offset=(0, 0, 0.61)))
        rotor_parts.append(arc_shell(f"Pole Shoe {k + 1}", c_rotor, M["core"], 0.97, 1.10,
                                     theta - D(45), theta + D(45), 1.6, seg=24))

    # Copper coils: a spiral of wire wound around each arm (two layers)
    commutator_x0 = 1.25
    seg_centers = [t + D(60) for t in pole_angles]  # commutator segment k sits between pole k and k+1
    for k, theta in enumerate(pole_angles):
        r_hat = Vector((0, math.cos(theta), math.sin(theta)))
        t_hat = Vector((0, -math.sin(theta), math.cos(theta)))
        x_hat = Vector((1, 0, 0))
        pts = []
        layers = [(0.92, 0.24, 0.36, 0.86), (0.99, 0.31, 0.86, 0.40)]  # half_axial, half_t, r_start, r_end
        for half_ax, half_t, r_a, r_b in layers:
            loop = rounded_rect(half_ax, half_t, 0.08)
            total = COIL_TURNS * len(loop)
            for i in range(total):
                ax, tt = loop[i % len(loop)]
                r = r_a + (r_b - r_a) * i / total
                pts.append(tuple(x_hat * ax + t_hat * tt + r_hat * r))
        rotor_parts.append(tube(f"Coil {k + 1}", c_rotor, M["copper"], pts, 0.035))

        # Leads from the two coil ends to two neighbouring commutator segments
        for end, seg_angle in ((pts[0], seg_centers[k - 1]), (pts[-1], seg_centers[k])):
            target = Vector((commutator_x0 + 0.05, 0.25 * math.cos(seg_angle), 0.25 * math.sin(seg_angle)))
            start = Vector(end)
            mid = (start + target) / 2 + Vector((0.1, 0, 0))
            rotor_parts.append(tube(f"Lead {k + 1}", c_rotor, M["copper"],
                                    [tuple(start), tuple(mid), tuple(target)], 0.025, smooth=True))

    # Commutator: 3 copper segments separated by small insulating gaps
    for k, c in enumerate(seg_centers):
        rotor_parts.append(arc_shell(f"Commutator Segment {k + 1}", c_rotor, M["copper"],
                                     0.12, 0.25, c - D(54), c + D(54), 0.40,
                                     x=commutator_x0 + 0.20, seg=24))
    rotor_parts.append(arc_shell("Commutator Insulator", c_rotor, M["black"], 0.10, 0.22, 0, TAU,
                                 0.42, x=commutator_x0 + 0.20))

    # Pulley with a white marker so you can see it turning
    rotor_parts.append(cylinder("Pulley", c_rotor, M["dark_steel"], 0.40, 0.25, (-2.1, 0, 0)))
    rotor_parts.append(box("Rotation Marker", c_rotor, M["white"], (0.27, 0.08, 0.30), (-2.1, 0, 0.25)))

    for part in rotor_parts:
        part.parent = rotor

    # ---------------- Brushes, springs, terminals, wires ----------------
    bx = commutator_x0 + 0.25
    for side, sign, term_mat, name in ((0, 1, M["red"], "+"), (1, -1, M["black"], "-")):
        tag = "Positive" if sign > 0 else "Negative"
        box(f"Brush {tag}", c_brush, M["carbon"], (0.20, 0.30, 0.16), (bx, sign * 0.40, 0))
        # spring (helix) pressing the brush on the commutator
        spring = []
        n = 80
        for i in range(n + 1):
            u = i / n
            a = u * 6 * TAU
            spring.append((bx + 0.06 * math.cos(a), sign * (0.55 + 0.30 * u), 0.06 * math.sin(a)))
        tube(f"Spring {tag}", c_brush, M["steel"], spring, 0.012)
        box(f"Brush Holder {tag}", c_brush, M["dark_steel"], (0.26, 0.06, 0.24), (bx, sign * 0.88, 0))
        box(f"Brush Post {tag}", c_brush, M["dark_steel"], (0.12, 0.08, 2.02), (bx, sign * 0.95, -0.89))
        # terminal on the base
        cylinder(f"Terminal {tag}", c_brush, term_mat, 0.10, 0.30, (2.35, sign * 1.1, -1.75), axis="Z")
        wire_pts = [(bx, sign * 0.90, 0.12), (bx, sign * 1.0, 0.5), (2.0, sign * 1.15, 0.35),
                    (2.35, sign * 1.1, -0.9), (2.35, sign * 1.1, -1.6)]
        tube(f"Wire {tag}", c_brush, term_mat, wire_pts, 0.03, smooth=True)

    # ---------------- Camera (orbits) & lights ----------------
    rig = empty("Camera Rig (rotates)", c_stage, loc=(0.2, 0, -0.3), size=0.6)
    cam_data = bpy.data.cameras.new("Camera")
    cam_data.lens = 40
    cam = bpy.data.objects.new("Camera", cam_data)
    c_stage.objects.link(cam)
    cam.parent = rig
    cam.location = (0, 11.5, 4.0)
    track = cam.constraints.new("TRACK_TO")
    track.target = rig
    track.track_axis = "TRACK_NEGATIVE_Z"
    track.up_axis = "UP_Y"
    scene.camera = cam

    sun = bpy.data.objects.new("Sun", bpy.data.lights.new("Sun", "SUN"))
    sun.data.energy = 3.0
    sun.rotation_euler = (D(50), D(10), D(30))
    c_stage.objects.link(sun)
    key = bpy.data.objects.new("Key Light", bpy.data.lights.new("Key Light", "AREA"))
    key.data.energy = 800
    key.data.size = 4
    key.location = (3, 5, 6)
    key.constraints.new("TRACK_TO").target = rotor
    c_stage.objects.link(key)

    # ---------------- Labels (always face the camera) ----------------
    if SHOW_LABELS:
        labels = [
            ("N  (magnet)", (0, 0.9, 2.05)),
            ("S  (magnet)", (0, 1.9, -1.35)),
            ("Armature coil", (-0.6, 2.1, 0.3)),
            ("Commutator", (1.9, 0.2, 0.75)),
            ("Brush", (1.75, 1.45, 0.35)),
            ("Shaft", (-2.4, 0, 0.85)),
            ("+", (2.35, 1.45, -1.3)),
            ("-", (2.35, -1.45, -1.3)),
        ]
        for text, loc in labels:
            cu = bpy.data.curves.new(f"Label {text}", "FONT")
            cu.body = text
            cu.align_x = "CENTER"
            cu.align_y = "CENTER"
            cu.size = 0.5 if text in "+-" else 0.24
            cu.extrude = 0.005
            cu.materials.append(M["label"])
            ob = bpy.data.objects.new(f"Label {text}", cu)
            ob.location = loc
            c_labels.objects.link(ob)
            ob.constraints.new("COPY_ROTATION").target = cam

    # ---------------- Animation ----------------
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = ORBIT_FRAMES
    spin_driver(rotor, 0, TAU / (ROTOR_SECONDS_PER_TURN * FPS))
    spin_driver(rig, 2, TAU / ORBIT_FRAMES)

    # ---------------- World & render ----------------
    world = scene.world or bpy.data.worlds.new("World")
    scene.world = world
    world.color = (0.05, 0.06, 0.08)
    try:
        world.use_nodes = True
    except Exception:
        pass
    if world.node_tree and world.node_tree.nodes.get("Background"):
        bg = world.node_tree.nodes["Background"]
        bg.inputs[0].default_value = (0.05, 0.06, 0.08, 1)
        bg.inputs[1].default_value = 0.8
    for engine in ("BLENDER_EEVEE_NEXT", "BLENDER_EEVEE"):
        try:
            scene.render.engine = engine
            break
        except TypeError:
            continue
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080

    # Show colours in the 3D view (Material Preview) when run from the UI
    try:
        for window in bpy.context.window_manager.windows:
            for area in window.screen.areas:
                if area.type == "VIEW_3D":
                    for space in area.spaces:
                        if space.type == "VIEW_3D":
                            space.shading.type = "MATERIAL"
    except Exception:
        pass

    scene.frame_set(1)
    print("DC motor model built.")


build()
