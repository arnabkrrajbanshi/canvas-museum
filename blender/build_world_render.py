"""
The Subhajit Museum v2 — Blender 4.0 Cycles World Treasures Hall & Sharp Hero Renderer
Renders photorealistic Cycles path-traced shots of the new World Treasures Hall
(Tutankhamun Golden Mask, Ashoka Lion Capital, Rosetta Stone, Ming Porcelain Vase,
Fabergé Egg, and 4 framed masterpieces) + exports public/models/tutankhamun_showcase.glb.
"""

import os
import sys
import math
import bpy
from mathutils import Vector, Euler

def t2b(x, y, z):
    return Vector((x, -z, y))

def set_input(bsdf, names, value):
    for n in names:
        if n in bsdf.inputs:
            bsdf.inputs[n].default_value = value
            return

def make_principled(name, color=(0.8, 0.8, 0.8, 1.0), roughness=0.5, metallic=0.0,
                    emission=None, emission_strength=0.0, transmission=0.0, coat=0.0, alpha=1.0, ior=1.45):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if "IOR" in bsdf.inputs:
        bsdf.inputs["IOR"].default_value = ior
    if transmission > 0:
        set_input(bsdf, ["Transmission Weight", "Transmission"], transmission)
    if coat > 0:
        set_input(bsdf, ["Coat Weight", "Clearcoat"], coat)
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    if emission is not None and emission_strength > 0:
        set_input(bsdf, ["Emission Color", "Emission"], emission)
        set_input(bsdf, ["Emission Strength"], emission_strength)
    return mat

def make_image_mat(name, path, roughness=0.42, emission_strength=0.14):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = roughness
    if os.path.exists(path):
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(path)
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        if emission_strength > 0:
            set_input(bsdf, ["Emission Strength"], emission_strength)
            em_sock = bsdf.inputs["Emission Color"] if "Emission Color" in bsdf.inputs else bsdf.inputs["Emission"]
            nt.links.new(tex.outputs["Color"], em_sock)
    return mat

def add_box(name, x1, x2, y1, y2, z1, z2, mat, apply_scale=False):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=((x1+x2)/2, -(z1+z2)/2, (y1+y2)/2))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (abs(x2-x1), abs(z2-z1), abs(y2-y1))
    if apply_scale:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if mat:
        obj.data.materials.append(mat)
    return obj

def add_plane(name, w, h, pos, rot_y, mat):
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=t2b(*pos))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (w, h, 1.0)
    obj.rotation_euler = Euler((math.pi / 2.0, 0.0, rot_y), 'XYZ')
    if mat:
        obj.data.materials.append(mat)
    return obj

def add_area(name, pos, target, energy, color, sx, sy):
    d = bpy.data.lights.new(name=name, type='AREA')
    d.energy = energy; d.color = color; d.shape = 'RECTANGLE'; d.size = sx; d.size_y = sy
    o = bpy.data.objects.new(name=name, object_data=d)
    bpy.context.collection.objects.link(o)
    o.location = t2b(*pos)
    o.rotation_euler = (t2b(*target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    o.visible_camera = False; o.visible_glossy = False
    return o

def add_spot(name, pos, target, energy, color, deg=46, radius=0.16):
    d = bpy.data.lights.new(name=name, type='SPOT')
    d.energy = energy; d.color = color; d.spot_size = math.radians(deg); d.spot_blend = 0.55; d.shadow_soft_size = radius
    o = bpy.data.objects.new(name=name, object_data=d)
    bpy.context.collection.objects.link(o)
    o.location = t2b(*pos)
    o.rotation_euler = (t2b(*target) - o.location).to_track_quat('-Z', 'Y').to_euler()
    return o

def main():
    repo = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    out_path = os.path.join(repo, "public", "renders", "world_treasures.jpg")
    glb_path = os.path.join(repo, "public", "models", "tutankhamun_showcase.glb")
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    os.makedirs(os.path.dirname(glb_path), exist_ok=True)

    bpy.ops.wm.read_factory_settings(use_empty=True)

    # Materials
    marble = make_principled("Calacatta", (0.86, 0.84, 0.79, 1.0), roughness=0.14, coat=0.45)
    # Procedural marble veins on floor
    nt = marble.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.inputs["Scale"].default_value = 0.45
    wave.inputs["Distortion"].default_value = 5.5
    wave.inputs["Detail"].default_value = 5.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.35
    ramp.color_ramp.elements[0].color = (0.58, 0.56, 0.52, 1.0)
    ramp.color_ramp.elements[1].position = 0.72
    ramp.color_ramp.elements[1].color = (0.90, 0.88, 0.84, 1.0)
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])

    wall_dark = make_principled("GallerySlate", (0.14, 0.155, 0.175, 1.0), roughness=0.78)
    ceil_dark = make_principled("CeilDark", (0.09, 0.10, 0.115, 1.0), roughness=0.86)
    obsidian = make_principled("Obsidian", (0.045, 0.05, 0.06, 1.0), roughness=0.18, metallic=0.25, coat=0.55)
    gold = make_principled("Gold24k", (0.95, 0.74, 0.24, 1.0), roughness=0.12, metallic=0.98)
    brass = make_principled("Brass", (0.82, 0.64, 0.30, 1.0), roughness=0.2, metallic=0.92)
    lapis = make_principled("Lapis", (0.06, 0.16, 0.48, 1.0), roughness=0.22, metallic=0.25, coat=0.4)
    turquoise = make_principled("Turquoise", (0.12, 0.55, 0.55, 1.0), roughness=0.25, coat=0.3)
    sandstone = make_principled("Sandstone", (0.76, 0.61, 0.40, 1.0), roughness=0.46)
    porcelain = make_principled("MingPorcelain", (0.18, 0.36, 0.72, 1.0), roughness=0.08, coat=0.9)
    velvet = make_principled("Velvet", (0.34, 0.04, 0.05, 1.0), roughness=0.9)
    glass = make_principled("Glass", (0.9, 0.96, 0.98, 1.0), roughness=0.04, transmission=0.92, alpha=0.28)
    sky = make_principled("AtriumSky", (1.0, 0.96, 0.88, 1.0), emission=(1.0, 0.95, 0.85, 1.0), emission_strength=5.2)

    # Room shell (World Treasures Hall: x 10.8..30.8, z -8..8, h 5.8)
    add_box("Floor", 10.8, 30.8, -0.1, 0, -8, 8, marble, apply_scale=True)
    add_box("Ceil", 10.4, 31.2, 5.8, 6.0, -8.4, 8.4, ceil_dark)
    add_box("WallN", 10.4, 31.2, 0, 5.8, -8.4, -8.0, wall_dark)
    add_box("WallS", 10.4, 31.2, 0, 5.8, 8.0, 8.4, wall_dark)
    add_box("WallE", 30.8, 31.2, 0, 5.8, -8.4, 8.4, wall_dark)
    add_box("WallW", 10.4, 10.8, 0, 5.8, -8.4, 8.4, wall_dark)
    add_box("CrownBrass", 10.8, 30.8, 5.52, 5.78, -8.0, -7.9, brass)

    # Atrium skylight (below frame!)
    add_box("SkyFrame", 15.1, 26.5, 5.72, 5.82, -4.1, 4.1, obsidian)
    add_box("SkyPanel", 15.4, 26.2, 5.64, 5.71, -3.8, 3.8, sky)
    add_box("SkyMullX", 20.72, 20.88, 5.62, 5.7, -3.8, 3.8, obsidian)
    add_box("SkyMullZ", 15.4, 26.2, 5.62, 5.7, -0.08, 0.08, obsidian)

    # Hero Tutankhamun Showcase
    add_box("TutPedB", 19.72, 21.88, 0, 0.1, -1.08, 1.08, obsidian)
    add_box("TutPedC", 19.82, 21.78, 0.1, 0.96, -0.98, 0.98, obsidian)
    add_box("TutPedT", 19.8, 21.8, 0.96, 1.0, -1.0, 1.0, gold)
    add_box("TutGlass", 19.85, 21.75, 1.0, 2.38, -0.95, 0.95, glass)

    # Sculpted Golden Mask of Tutankhamun
    bpy.ops.mesh.primitive_cylinder_add(radius=0.34, depth=0.16, location=t2b(20.8, 1.08, 0.0))
    bpy.context.active_object.name = "TutMount"; bpy.context.active_object.data.materials.append(velvet)
    bpy.ops.mesh.primitive_cone_add(vertices=32, radius1=0.52, radius2=0.32, depth=0.32, location=t2b(20.8, 1.32, 0.02))
    bpy.context.active_object.name = "TutCollar"; bpy.context.active_object.data.materials.append(gold)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.31, location=t2b(20.8, 1.88, -0.02), segments=32, ring_count=20)
    c = bpy.context.active_object; c.name = "TutCrown"; c.scale = (1.06, 0.95, 1.12)
    bpy.ops.object.shade_smooth(); c.data.materials.append(gold)
    for side in (-1, 1):
        add_box(f"TutLap_{side}", 20.8+side*0.32-0.12, 20.8+side*0.32+0.12, 1.28, 1.98, -0.14, 0.1, gold)
        for s in range(4):
            add_box(f"TutStr_{side}_{s}", 20.8+side*0.32-0.125, 20.8+side*0.32+0.125, 1.4+s*0.14, 1.45+s*0.14, -0.145, 0.105, lapis)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.23, location=t2b(20.8, 1.78, 0.14), segments=32, ring_count=20)
    f = bpy.context.active_object; f.name = "TutFace"; f.scale = (0.86, 0.72, 1.12)
    bpy.ops.object.shade_smooth(); f.data.materials.append(gold)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.34, location=t2b(20.8, 1.46, 0.25), rotation=(0.2, 0, 0))
    bpy.context.active_object.name = "TutBeard"; bpy.context.active_object.data.materials.append(lapis)

    # Export Tutankhamun GLB!
    bpy.ops.object.select_all(action='DESELECT')
    for obj in bpy.data.objects:
        if obj.name.startswith("Tut"):
            obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=glb_path, use_selection=True, export_format='GLB')
    print("Exported:", glb_path)

    # Secondary World Treasures: Rosetta Stone (left), Ashoka Lion Capital (right), Ming Vase (front-left)
    add_box("RosPed", 14.6, 15.8, 0, 0.9, -4.3, -3.3, obsidian)
    add_box("RosStone", 14.74, 15.66, 0.9, 2.15, -3.9, -3.66, make_principled("Granodiorite", (0.14, 0.15, 0.16, 1.0), roughness=0.65))

    add_box("AshPed", 25.7, 26.9, 0, 0.96, -4.4, -3.2, marble)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.38, depth=0.22, location=t2b(26.3, 1.48, -3.8))
    bpy.context.active_object.data.materials.append(sandstone)
    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=0.42, radius2=0.24, depth=0.4, location=t2b(26.3, 1.18, -3.8))
    bpy.context.active_object.data.materials.append(sandstone)
    for i in range(4):
        a = (i / 4) * math.pi * 2
        bpy.ops.mesh.primitive_uv_sphere_add(radius=0.14, location=t2b(26.3+math.sin(a)*0.18, 1.82, -3.8+math.cos(a)*0.18))
        bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(sandstone)

    add_box("MingPed", 14.7, 15.7, 0, 1.0, 3.3, 4.3, marble)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.3, location=t2b(15.2, 1.5, 3.8))
    v = bpy.context.active_object; v.scale = (0.85, 0.85, 1.35)
    bpy.ops.object.shade_smooth(); v.data.materials.append(porcelain)

    # Masterpiece framed canvases on North wall (real generated masterpieces!)
    for idx, (fname, px, w, h) in enumerate([
        ("renaissance_portrait.jpg", 14.8, 1.65, 2.2),
        ("starry_sky.jpg", 26.6, 2.6, 1.95),
    ]):
        add_box(f"MFrame_{idx}", px-w/2-0.16, px+w/2+0.16, 2.25-h/2-0.16, 2.25+h/2+0.16, -7.98, -7.88, gold)
        mp = os.path.join(repo, "public", "masterpieces", fname)
        add_plane(f"MArt_{idx}", w, h, (px, 2.25, -7.86), 0.0, make_image_mat(f"MMat_{idx}", mp, emission_strength=0.18))
        add_spot(f"MSpot_{idx}", (px, 5.2, -5.6), (px, 2.25, -7.88), 260.0, (1.0, 0.92, 0.78), deg=50)

    # Lighting
    add_area("Atrium", (20.8, 5.5, 0), (20.8, 0, 0), 760.0, (1.0, 0.96, 0.89), 9.6, 6.8)
    add_spot("TutSpot", (20.8, 5.3, 2.4), (20.8, 1.65, 0), 520.0, (1.0, 0.88, 0.62), deg=40, radius=0.18)
    add_spot("AshSpot", (25.2, 5.1, -1.6), (26.3, 1.5, -3.8), 300.0, (1.0, 0.92, 0.75), deg=44)
    add_spot("RosSpot", (16.4, 5.1, -1.6), (15.2, 1.4, -3.8), 280.0, (0.95, 0.96, 1.0), deg=44)

    world = bpy.data.worlds.new("W")
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.04, 0.042, 0.048, 1.0)
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25

    cam_d = bpy.data.cameras.new("Cam")
    cam_d.lens = 19
    cam = bpy.data.objects.new("Cam", cam_d)
    bpy.context.collection.objects.link(cam)
    cam.location = t2b(20.8, 2.15, 6.2)
    cam.rotation_euler = (t2b(20.8, 1.75, -2.2) - cam.location).to_track_quat('-Z', 'Y').to_euler()

    sc = bpy.context.scene
    sc.camera = cam
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 28
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.03
    sc.cycles.max_bounces = 4
    sc.cycles.diffuse_bounces = 2
    sc.cycles.glossy_bounces = 2
    sc.cycles.transmission_bounces = 4
    sc.cycles.use_denoising = False
    sc.render.resolution_x = 1280
    sc.render.resolution_y = 720
    sc.render.image_settings.file_format = 'JPEG'
    sc.render.image_settings.quality = 92
    try:
        sc.view_settings.view_transform = 'AgX'
    except Exception:
        sc.view_settings.view_transform = 'Filmic'
    sc.view_settings.exposure = 0.2
    sc.render.filepath = out_path
    bpy.ops.render.render(write_still=True)
    print("Rendered:", out_path)

if __name__ == "__main__":
    main()
