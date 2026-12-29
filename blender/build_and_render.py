"""
The Subhajit Museum — Blender Cycles Photorealistic Render & glTF Export Pipeline
Compatible with Blender 4.0+ (headless CLI).

Usage:
  blender --background --python blender/build_and_render.py -- --mode all
  blender --background --python blender/build_and_render.py -- --mode renders --samples 48
  blender --background --python blender/build_and_render.py -- --mode glb

Outputs:
  public/renders/main_hall_day.jpg
  public/renders/main_hall_evening.jpg
  public/renders/memory_wing.jpg
  public/renders/control_room.jpg
  public/models/museum_props.glb (optional lightweight Blender-authored hero centerpiece)
"""

import os
import sys
import math
import json
import bpy
from mathutils import Vector, Euler

# Coordinate mapping: Three.js (x, y-up, z) -> Blender (x, -z, y-up)
def t2b(x, y, z):
    return Vector((x, -z, y))

def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1:]
    else:
        argv = []
    opts = {
        "mode": "renders",
        "samples": 40,
        "width": 1280,
        "height": 720,
        "out_dir": "public/renders",
        "models_dir": "public/models",
    }
    i = 0
    while i < len(argv):
        a = argv[i]
        if a == "--mode" and i + 1 < len(argv):
            opts["mode"] = argv[i + 1]; i += 2
        elif a == "--samples" and i + 1 < len(argv):
            opts["samples"] = int(argv[i + 1]); i += 2
        elif a == "--width" and i + 1 < len(argv):
            opts["width"] = int(argv[i + 1]); i += 2
        elif a == "--height" and i + 1 < len(argv):
            opts["height"] = int(argv[i + 1]); i += 2
        else:
            i += 1
    return opts

# ======================== MATERIAL HELPERS (BLENDER 4.0 SAFE) ========================
def set_input(bsdf, names, value):
    for n in names:
        if n in bsdf.inputs:
            bsdf.inputs[n].default_value = value
            return

def make_principled(name, color=(0.8, 0.8, 0.8, 1.0), roughness=0.5, metallic=0.0,
                    emission=None, emission_strength=0.0, alpha=1.0, ior=1.45,
                    transmission=0.0, coat=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes.get("Principled BSDF")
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

def make_oak_floor_mat(name="OakFloor", dark=False):
    mat = make_principled(name, roughness=0.34, coat=0.28)
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    mapping = nt.nodes.new("ShaderNodeMapping")
    mapping.inputs["Scale"].default_value = (1.6, 5.5, 1.0)
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 9.0
    noise.inputs["Detail"].default_value = 8.0
    noise.inputs["Roughness"].default_value = 0.65
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = 'BANDS'
    wave.bands_direction = 'X'
    wave.inputs["Scale"].default_value = 3.2
    wave.inputs["Distortion"].default_value = 4.2
    wave.inputs["Detail"].default_value = 4.0

    brick = nt.nodes.new("ShaderNodeTexBrick")
    brick.offset = 0.5
    brick.inputs["Scale"].default_value = 1.6
    brick.inputs["Mortar Size"].default_value = 0.01
    brick.inputs["Mortar Smooth"].default_value = 0.25
    brick.inputs["Brick Width"].default_value = 2.4
    brick.inputs["Row Height"].default_value = 0.36
    if dark:
        brick.inputs["Color1"].default_value = (0.19, 0.12, 0.075, 1.0)
        brick.inputs["Color2"].default_value = (0.28, 0.18, 0.11, 1.0)
        brick.inputs["Mortar"].default_value = (0.04, 0.025, 0.015, 1.0)
    else:
        brick.inputs["Color1"].default_value = (0.39, 0.28, 0.17, 1.0)
        brick.inputs["Color2"].default_value = (0.50, 0.37, 0.23, 1.0)
        brick.inputs["Mortar"].default_value = (0.10, 0.065, 0.038, 1.0)

    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = 'RGBA'
    mix.blend_type = 'MULTIPLY'
    mix.inputs["Factor"].default_value = 0.28

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08
    bump.inputs["Distance"].default_value = 0.01

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (0.24, 0.24, 0.24, 1.0)
    ramp.color_ramp.elements[1].position = 0.78
    ramp.color_ramp.elements[1].color = (0.46, 0.46, 0.46, 1.0)

    nt.links.new(tex_coord.outputs["Object"], mapping.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], wave.inputs["Vector"])
    nt.links.new(mapping.outputs["Vector"], noise.inputs["Vector"])
    nt.links.new(tex_coord.outputs["Object"], brick.inputs["Vector"])
    nt.links.new(brick.outputs["Color"], mix.inputs[6])
    nt.links.new(wave.outputs["Color"], mix.inputs[7])
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(brick.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat

def make_plaster_mat(name="Plaster", base=(0.82, 0.78, 0.71, 1.0)):
    mat = make_principled(name, color=base, roughness=0.86)
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.2
    noise.inputs["Detail"].default_value = 6.0
    noise.inputs["Roughness"].default_value = 0.62
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.045
    bump.inputs["Distance"].default_value = 0.008
    mix = nt.nodes.new("ShaderNodeMix")
    mix.data_type = 'RGBA'
    mix.inputs["Factor"].default_value = 0.14
    mix.inputs[6].default_value = base
    mix.inputs[7].default_value = (base[0]*0.78, base[1]*0.76, base[2]*0.74, 1.0)
    nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], mix.inputs["Factor"])
    nt.links.new(mix.outputs[2], bsdf.inputs["Base Color"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat

def make_travertine_mat(name="Travertine"):
    mat = make_principled(name, color=(0.74, 0.68, 0.58, 1.0), roughness=0.42, coat=0.14)
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    tc = nt.nodes.new("ShaderNodeTexCoord")
    wave = nt.nodes.new("ShaderNodeTexWave")
    wave.wave_type = 'BANDS'
    wave.bands_direction = 'Z'
    wave.inputs["Scale"].default_value = 5.2
    wave.inputs["Distortion"].default_value = 3.5
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.58, 0.52, 0.43, 1.0)
    ramp.color_ramp.elements[1].color = (0.83, 0.77, 0.68, 1.0)
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.03
    nt.links.new(tc.outputs["Object"], wave.inputs["Vector"])
    nt.links.new(wave.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(wave.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat

def make_image_mat(name, image_path, roughness=0.45, emission_strength=0.0):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = roughness
    set_input(bsdf, ["Specular IOR Level", "Specular"], 0.35)
    if os.path.exists(image_path):
        img = bpy.data.images.load(image_path)
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = img
        nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        if emission_strength > 0:
            nt.links.new(tex.outputs["Color"], bsdf.inputs["Emission Color" if "Emission Color" in bsdf.inputs else "Emission"])
            set_input(bsdf, ["Emission Strength"], emission_strength)
    return mat

# ======================== GEOMETRY HELPERS ========================
def add_box(name, x1, x2, y1, y2, z1, z2, mat):
    """Add box in Three.js coordinates (x, y-up, z) mapped cleanly to Blender."""
    cx = (x1 + x2) / 2.0
    cy = -(z1 + z2) / 2.0
    cz = (y1 + y2) / 2.0
    sx = abs(x2 - x1)
    sy = abs(z2 - z1)
    sz = abs(y2 - y1)
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(cx, cy, cz))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (sx, sy, sz)
    if mat:
        obj.data.materials.append(mat)
    return obj

def add_plane_uv(name, width, height, center_three, rot_y_three, mat):
    """Place a single upright UV-mapped plane oriented like Three.js PlaneGeometry."""
    bpy.ops.mesh.primitive_plane_add(size=1.0, location=t2b(*center_three))
    obj = bpy.context.active_object
    obj.name = name
    # Default Blender plane lies in XY facing +Z. Rotate +90° around X so it faces -Y (Three.js +Z!).
    obj.scale = (width, height, 1.0)
    # rot_y_three rotates around vertical axis (Blender Z)
    obj.rotation_euler = Euler((math.pi / 2.0, 0.0, rot_y_three), 'XYZ')
    if mat:
        obj.data.materials.append(mat)
    return obj

def add_area_light(name, pos_three, target_three, energy, color, size_x, size_y=None):
    data = bpy.data.lights.new(name=name, type='AREA')
    data.energy = energy
    data.color = color
    data.shape = 'RECTANGLE' if size_y else 'SQUARE'
    data.size = size_x
    if size_y:
        data.size_y = size_y
    obj = bpy.data.objects.new(name=name, object_data=data)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*pos_three)
    direction = t2b(*target_three) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    obj.visible_camera = False
    obj.visible_glossy = False
    return obj

def add_spot_light(name, pos_three, target_three, energy, color, spot_deg=48, blend=0.5, radius=0.14):
    data = bpy.data.lights.new(name=name, type='SPOT')
    data.energy = energy
    data.color = color
    data.spot_size = math.radians(spot_deg)
    data.spot_blend = blend
    data.shadow_soft_size = radius
    obj = bpy.data.objects.new(name=name, object_data=data)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*pos_three)
    direction = t2b(*target_three) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    return obj

def make_camera(name, pos_three, target_three, lens_mm=24):
    data = bpy.data.cameras.new(name=name)
    data.lens = lens_mm
    data.clip_start = 0.1
    data.clip_end = 100.0
    obj = bpy.data.objects.new(name=name, object_data=data)
    bpy.context.collection.objects.link(obj)
    obj.location = t2b(*pos_three)
    direction = t2b(*target_three) - obj.location
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()
    return obj

# ======================== TEXT PLAQUE GENERATOR (PIL) ========================
def ensure_hero_and_cctv_textures(tmp_dir):
    os.makedirs(tmp_dir, exist_ok=True)
    hero_path = os.path.join(tmp_dir, "hero_sign.png")
    if os.path.exists(hero_path):
        return hero_path
    try:
        from PIL import Image, ImageDraw, ImageFont
        img = Image.new("RGBA", (1280, 384), (222, 212, 194, 255))
        d = ImageDraw.Draw(img)
        d.line([(280, 72), (1000, 72)], fill=(176, 138, 72, 255), width=4)
        d.line([(420, 316), (860, 316)], fill=(176, 138, 72, 255), width=3)
        try:
            f_title = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 72)
            f_sub = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf", 32)
            f_k = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 22)
        except Exception:
            f_title = f_sub = f_k = ImageFont.load_default()
        d.text((640, 44), "PERMANENT EXHIBITION", fill=(142, 108, 52, 255), font=f_k, anchor="mm")
        d.text((640, 178), "THE SUBHAJIT MUSEUM", fill=(28, 24, 19, 255), font=f_title, anchor="mm")
        d.text((640, 260), "Dedicated to Subhajit — Friendship & Memories", fill=(78, 64, 46, 255), font=f_sub, anchor="mm")
        img.save(hero_path)
        return hero_path
    except Exception as e:
        print("PIL texture fallback:", e)
        return None

# ======================== BUILD MUSEUM SCENE ========================
def build_museum(repo_root):
    oak_light = make_oak_floor_mat("OakLight", dark=False)
    oak_warm = make_oak_floor_mat("OakWarm", dark=True)
    plaster_main = make_plaster_mat("PlasterMain", (0.84, 0.80, 0.73, 1.0))
    plaster_wing = make_plaster_mat("PlasterWing", (0.76, 0.72, 0.66, 1.0))
    slate_wall = make_principled("SlateWall", (0.09, 0.11, 0.14, 1.0), roughness=0.52, metallic=0.25)
    slate_floor = make_principled("SlateFloor", (0.075, 0.09, 0.115, 1.0), roughness=0.32, metallic=0.28, coat=0.25)
    travertine = make_travertine_mat("Travertine")
    walnut = make_principled("Walnut", (0.14, 0.085, 0.05, 1.0), roughness=0.36, coat=0.22)
    brass = make_principled("Brass", (0.82, 0.64, 0.30, 1.0), roughness=0.20, metallic=0.95)
    dark_steel = make_principled("DarkSteel", (0.10, 0.115, 0.135, 1.0), roughness=0.34, metallic=0.82)
    obsidian = make_principled("Obsidian", (0.045, 0.05, 0.058, 1.0), roughness=0.18, metallic=0.2, coat=0.6)
    ceiling = make_principled("Ceiling", (0.88, 0.86, 0.82, 1.0), roughness=0.92)
    control_ceil = make_principled("ControlCeil", (0.055, 0.068, 0.085, 1.0), roughness=0.82)
    skylight_mat = make_principled("Skylight", (1.0, 0.96, 0.88, 1.0), roughness=0.15,
                                   emission=(1.0, 0.94, 0.82, 1.0), emission_strength=4.8)
    matboard = make_principled("MatBoard", (0.94, 0.91, 0.86, 1.0), roughness=0.88)
    glass = make_principled("Glass", (0.90, 0.96, 0.98, 1.0), roughness=0.04, ior=1.50,
                            transmission=0.92, alpha=0.35)
    rope_mat = make_principled("VelvetRope", (0.36, 0.055, 0.045, 1.0), roughness=0.88)
    teal_strip = make_principled("TealStrip", (0.28, 0.85, 0.78, 1.0), roughness=0.2,
                                 emission=(0.24, 0.85, 0.78, 1.0), emission_strength=6.5)
    orb_mat = make_principled("MonumentOrb", (1.0, 0.90, 0.68, 1.0), roughness=0.12,
                              emission=(1.0, 0.76, 0.34, 1.0), emission_strength=8.5)
    globe_mat = make_principled("MemoryGlobe", (0.14, 0.36, 0.48, 1.0), roughness=0.14,
                                metallic=0.42, coat=0.8,
                                emission=(0.10, 0.30, 0.42, 1.0), emission_strength=1.2)
    lantern_mat = make_principled("LanternCore", (1.0, 0.85, 0.55, 1.0), roughness=0.25,
                                  emission=(1.0, 0.70, 0.25, 1.0), emission_strength=9.0)

    # Floors (apply scale so procedural oak planks & travertine veins render at real architectural meters!)
    f_main = add_box("Floor_Main", -10, 10, -0.1, 0, -8, 8, oak_light)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add_box("Floor_Arch", 10.0, 10.8, -0.1, 0, -2.2, 2.2, travertine)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add_box("Floor_Wing", 10.8, 28.8, -0.1, 0, -8, 8, oak_warm)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add_box("Floor_Control", 3.4, 17.4, -0.1, 0, 8.8, 16.8, slate_floor)
    add_box("Floor_DoorM", 5.4, 7.8, -0.1, 0, 8.0, 8.8, dark_steel)
    add_box("Floor_DoorW", 13.0, 15.4, -0.1, 0, 8.0, 8.8, dark_steel)

    # Ceilings
    add_box("Ceil_Main", -10.4, 10.4, 5.0, 5.2, -8.4, 8.4, ceiling)
    add_box("Ceil_Wing", 10.4, 29.2, 5.0, 5.2, -8.4, 8.4, ceiling)
    add_box("Ceil_Control", 3.0, 17.8, 3.6, 3.85, 8.4, 17.2, control_ceil)

    # Skylights (glowing diffuser sits BELOW the walnut surround frame so it's never occluded!)
    sky_panels = [
        (-4.5, 4.5, -3.5, -0.8),
        (-4.5, 4.5, 1.5, 4.2),
        (15.0, 24.5, -3.5, -0.8),
        (15.0, 24.5, 1.5, 4.2),
    ]
    for idx, (x1, x2, z1, z2) in enumerate(sky_panels):
        add_box(f"SkyFrame_{idx}", x1-0.22, x2+0.22, 4.92, 5.02, z1-0.22, z2+0.22, walnut)
        add_box(f"SkyPanel_{idx}", x1, x2, 4.86, 4.91, z1, z2, skylight_mat)

    # Main Hall Walls
    add_box("Wall_MainN", -10.4, 10.4, 0, 5.0, -8.4, -8.0, plaster_main)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add_box("Wall_MainW", -10.4, -10.0, 0, 5.0, -8.0, 8.0, plaster_main)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    add_box("Base_MainN", -10.0, 10.0, 0, 0.22, -8.02, -7.94, walnut)
    add_box("Base_MainW", -10.02, -9.94, 0, 0.22, -8.0, 8.0, walnut)
    add_box("HeroBackPanel", -3.9, 3.9, 1.65, 4.65, -8.0, -7.96, travertine)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)

    # Hero Dedication Sign (positioned cleanly above Monument rings)
    hero_path = ensure_hero_and_cctv_textures("/tmp/museum_blender_tex")
    if hero_path:
        hero_mat = make_image_mat("HeroSignMat", hero_path, roughness=0.5, emission_strength=0.22)
        add_plane_uv("HeroSign", 6.6, 1.98, (0, 3.62, -7.94), 0.0, hero_mat)

    # Shared Wall + Archway
    add_box("Wall_SharedN", 10.0, 10.8, 0, 5.0, -8.4, -2.2, plaster_main)
    add_box("Wall_SharedS", 10.0, 10.8, 0, 5.0, 2.2, 8.4, plaster_main)
    add_box("Wall_SharedTop", 10.0, 10.8, 3.7, 5.0, -2.2, 2.2, plaster_main)
    add_box("ArchTrimN", 9.92, 10.88, 0, 3.7, -2.34, -2.12, walnut)
    add_box("ArchTrimS", 9.92, 10.88, 0, 3.7, 2.12, 2.34, walnut)
    add_box("ArchTrimTop", 9.9, 10.9, 3.58, 3.82, -2.34, 2.34, walnut)
    add_box("ArchBrass", 9.88, 10.92, 3.55, 3.59, -2.2, 2.2, brass)

    # Memory Wing Walls
    add_box("Wall_WingN", 10.4, 29.2, 0, 5.0, -8.4, -8.0, plaster_wing)
    add_box("Wall_WingE", 28.8, 29.2, 0, 5.0, -8.0, 8.0, plaster_wing)
    add_box("Base_WingN", 10.8, 28.8, 0, 0.22, -8.02, -7.94, walnut)
    add_box("Base_WingE", 28.74, 28.82, 0, 0.22, -8.0, 8.0, walnut)

    # South Wall + Observation Windows into Control Room
    add_box("Wall_SW", -10.4, 3.8, 0, 5.0, 8.0, 8.8, plaster_main)
    add_box("Wall_SE", 17.0, 29.2, 0, 5.0, 8.0, 8.8, plaster_wing)
    add_box("Wall_CtrlHeader", 3.4, 17.4, 3.6, 5.0, 8.0, 8.8, plaster_main)
    add_box("Ctrl_W", 3.0, 3.4, 0, 3.6, 8.4, 17.2, slate_wall)
    add_box("Ctrl_E", 17.4, 17.8, 0, 3.6, 8.4, 17.2, slate_wall)
    add_box("Ctrl_S", 3.0, 17.8, 0, 3.6, 16.8, 17.2, slate_wall)
    add_box("Strip_CN", 4.0, 16.8, 3.52, 3.58, 9.6, 9.72, teal_strip)
    add_box("Strip_CS", 4.0, 16.8, 3.52, 3.58, 15.6, 15.72, teal_strip)

    # Pillars & Glass windows
    for nm, x1, x2 in [("P1",5.1,5.4),("P2",7.8,8.2),("P3",9.6,11.2),("P4",12.6,13.0),("P5",15.4,15.8)]:
        add_box(nm, x1, x2, 0, 3.6, 8.0, 8.8, dark_steel if nm!="P3" else plaster_main)
    for nm, x1, x2 in [("Win1",3.8,5.1),("Win2",8.2,9.6),("Win3",11.2,12.6),("Win4",15.8,17.0)]:
        add_box(nm+"_B", x1, x2, 0, 1.0, 8.0, 8.8, plaster_main)
        add_box(nm+"_T", x1, x2, 2.85, 3.6, 8.0, 8.8, plaster_main)
        add_box(nm+"_G", x1, x2, 1.0, 2.85, 8.37, 8.43, glass)

    # Control Room Desk & 6 CCTV Monitors (filled with real museum photos!)
    add_box("CtrlDesk", 6.3, 14.5, 0.72, 0.82, 13.08, 14.22, dark_steel)
    add_box("CtrlDeskTrim", 6.28, 14.52, 0.79, 0.83, 13.06, 13.09, teal_strip)
    for dx in (-3.6, 0.0, 3.6):
        add_box(f"DeskLeg_{dx}", 10.4+dx-0.22, 10.4+dx+0.22, 0, 0.72, 13.18, 14.12, dark_steel)
    add_box("ServerRack", 3.68, 4.62, 0, 2.35, 11.55, 14.45, dark_steel)

    # Monitor Wall (6 glowing screens displaying highlights of the museum collection)
    cctv_photos = [
        "03_bridge_outing.jpg", "04_riverfront_trio.jpg", "06_festive_gathering.jpg",
        "09_new_year_bridge.jpg", "12_savin_kingdom.jpg", "14_floodlights_night.jpg"
    ]
    add_box("MonitorBankBack", 4.5, 16.3, 0.15, 3.45, 16.58, 16.72, dark_steel)
    for idx, fname in enumerate(cctv_photos):
        row, col = divmod(idx, 3)
        mx = 10.4 + (col - 1) * 3.83
        my = 2.62 - row * 1.94
        add_box(f"MonFrame_{idx}", mx-1.82, mx+1.82, my-0.90, my+0.90, 16.46, 16.58, dark_steel)
        p_path = os.path.join(repo_root, "public", "photos", fname)
        smat = make_image_mat(f"MonMat_{idx}", p_path, roughness=0.18, emission_strength=1.15)
        add_plane_uv(f"MonScreen_{idx}", 3.48, 1.56, (mx, my - 0.04, 16.45), math.pi, smat)

    # Pedestal & Bench Helpers
    def add_pedestal(name, x, z, w, h, d, vitrine_h=0.0):
        add_box(name+"_B", x-w/2-0.09, x+w/2+0.09, 0, 0.1, z-d/2-0.09, z+d/2+0.09, obsidian)
        add_box(name+"_C", x-w/2, x+w/2, 0.1, h-0.02, z-d/2, z+d/2, travertine)
        add_box(name+"_T", x-w/2-0.02, x+w/2+0.02, h-0.02, h+0.02, z-d/2-0.02, z+d/2+0.02, brass)
        if vitrine_h > 0:
            add_box(name+"_V", x-w/2+0.03, x+w/2-0.03, h+0.02, h+vitrine_h, z-d/2+0.03, z+d/2-0.03, glass)

    def add_bench(name, x, z):
        for i in range(-2, 3):
            add_box(f"{name}_S{i}", x-1.1, x+1.1, 0.45, 0.51, z+i*0.145-0.055, z+i*0.145+0.055, walnut)
        for lx in (-0.88, 0.88):
            add_box(f"{name}_L{lx}", x+lx-0.04, x+lx+0.04, 0, 0.45, z-0.31, z+0.31, dark_steel)
            add_box(f"{name}_BR{lx}", x+lx-0.045, x+lx+0.045, 0, 0.04, z-0.33, z+0.33, brass)

    # Main Hall Centerpiece: The Friendship Monument
    add_pedestal("Monument", 0, -2.4, 1.85, 0.96, 1.85)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.25, location=t2b(0, 1.98, -2.4), segments=32, ring_count=20)
    orb = bpy.context.active_object; orb.name = "MonumentOrb"
    bpy.ops.object.shade_smooth(); orb.data.materials.append(orb_mat)
    for i in range(3):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.46 + i * 0.12, minor_radius=0.032,
            major_segments=64, minor_segments=16,
            location=t2b(0, 1.98, -2.4),
            rotation=(i * 0.85, i * 0.35, i * 1.1)
        )
        t = bpy.context.active_object; t.name = f"MonumentRing_{i}"
        bpy.ops.object.shade_smooth(); t.data.materials.append(brass)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.06, depth=0.65, location=t2b(0, 1.28, -2.4))
    bpy.context.active_object.data.materials.append(obsidian)

    # Stanchion posts around Friendship Monument & Globe
    for cx, cz, rad in [(0, -2.4, 1.62), (19.8, 0, 1.65)]:
        for i in range(4):
            ang = (i / 4.0) * math.pi * 2 + math.pi / 4
            px, pz = cx + math.cos(ang)*rad, cz + math.sin(ang)*rad
            bpy.ops.mesh.primitive_cylinder_add(radius=0.13, depth=0.04, location=t2b(px, 0.02, pz))
            bpy.context.active_object.data.materials.append(brass)
            bpy.ops.mesh.primitive_cylinder_add(radius=0.022, depth=0.84, location=t2b(px, 0.44, pz))
            bpy.context.active_object.data.materials.append(brass)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=0.038, location=t2b(px, 0.88, pz))
            bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(brass)

    # Main Hall Secondary Artifacts
    add_pedestal("Armillary", -5.2, -3.5, 0.95, 1.05, 0.95, vitrine_h=0.95)
    for i in range(4):
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.28, minor_radius=0.016, major_segments=48, minor_segments=12,
            location=t2b(-5.2, 1.52, -3.5), rotation=(i*0.78, i*0.5, 0)
        )
        bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(brass)

    add_pedestal("Monolith", 5.2, -3.5, 0.95, 1.05, 0.95)
    for i in range(5):
        s = 0.52 - i * 0.06
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=t2b(5.2, 1.15 + i*0.155, -3.5), rotation=(0, 0, i*0.28))
        b = bpy.context.active_object; b.scale = (s, s, 0.14)
        b.data.materials.append(obsidian if i % 2 == 0 else brass)

    add_pedestal("Hourglass", -5.2, 2.8, 0.92, 1.05, 0.92, vitrine_h=0.88)
    add_bench("BenchMW", -2.8, 1.25)
    add_bench("BenchME", 2.8, 1.25)

    # Memory Wing Artifacts
    add_pedestal("GlobePed", 19.8, 0.0, 1.9, 0.96, 1.9)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.42, location=t2b(19.8, 1.92, 0.0), segments=48, ring_count=28)
    bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(globe_mat)
    for rx, ry in [(0,0), (math.pi/2,0), (0,math.pi/2)]:
        bpy.ops.mesh.primitive_torus_add(
            major_radius=0.56, minor_radius=0.024, major_segments=64, minor_segments=14,
            location=t2b(19.8, 1.92, 0.0), rotation=(rx, ry, 0)
        )
        bpy.ops.object.shade_smooth(); bpy.context.active_object.data.materials.append(brass)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.56, location=t2b(19.8, 1.24, 0.0))
    bpy.context.active_object.data.materials.append(obsidian)

    add_pedestal("CameraRelic", 15.0, -4.0, 0.95, 1.05, 0.95, vitrine_h=0.78)
    add_box("DSLR_Body", 14.78, 15.22, 1.14, 1.42, -4.1, -3.9, obsidian)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.11, depth=0.22, location=t2b(15.0, 1.27, -3.84), rotation=(math.pi/2, 0, 0))
    bpy.context.active_object.data.materials.append(dark_steel)

    add_pedestal("NightBeacon", 24.3, 3.1, 0.92, 1.05, 0.92)
    bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.16, depth=0.44, location=t2b(24.3, 1.38, 3.1))
    bpy.context.active_object.data.materials.append(lantern_mat)

    add_pedestal("Vinyl", 24.3, -4.0, 0.92, 1.05, 0.92)
    add_pedestal("SavinArch", 15.0, 3.1, 0.92, 1.05, 0.92, vitrine_h=0.78)
    add_bench("BenchWN", 19.8, -4.05)
    add_bench("BenchWS", 19.8, 4.05)

    # All 15 Framed Photo Canvases (exact match to src/photosData.js!)
    photos = [
        ("01_school_days.jpg", 720, 521, -9.88, 2.05, -4.2, math.pi/2, 1.55, 2.35, "walnut"),
        ("02_green_lights.jpg", 712, 534, -9.88, 2.05, 0.0, math.pi/2, 1.55, 2.35, "walnut"),
        ("03_bridge_outing.jpg", 1280, 960, -9.88, 2.05, 4.1, math.pi/2, 1.65, 2.4, "brass"),
        ("04_riverfront_trio.jpg", 960, 1280, -6.2, 2.1, -7.88, 0.0, 1.95, 1.6, "brass"),
        ("05_horizon_gaze.jpg", 960, 1280, 6.2, 2.1, -7.88, 0.0, 1.95, 1.6, "walnut"),
        ("06_festive_gathering.jpg", 1280, 960, 9.88, 2.05, -5.2, -math.pi/2, 1.75, 2.45, "brass"),
        ("07_morning_bench.jpg", 1280, 960, 9.88, 2.05, 5.2, -math.pi/2, 1.65, 2.35, "walnut"),
        ("08_checking_the_shot.jpg", 960, 1280, -3.6, 2.1, 7.88, math.pi, 1.9, 1.55, "walnut"),
        ("09_new_year_bridge.jpg", 1280, 960, 15.0, 2.05, -7.88, 0.0, 1.75, 2.45, "brass"),
        ("10_corridor_frame.jpg", 960, 1280, 20.0, 2.1, -7.88, 0.0, 2.0, 1.6, "walnut"),
        ("11_winter_evening.jpg", 1280, 720, 24.8, 2.05, -7.88, 0.0, 1.65, 2.85, "brass"),
        ("12_savin_kingdom.jpg", 1280, 960, 28.68, 2.05, -2.8, -math.pi/2, 1.75, 2.45, "brass"),
        ("13_viewfinder.jpg", 960, 1280, 10.92, 2.1, -5.2, math.pi/2, 1.95, 1.6, "brass"),
        ("14_floodlights_night.jpg", 1280, 960, 28.68, 2.05, 2.8, -math.pi/2, 1.75, 2.45, "walnut"),
        ("15_indoors_snapshot.jpg", 621, 1280, 22.4, 2.15, 7.88, math.pi, 2.2, 1.2, "walnut"),
    ]
    for i, (fname, pw, ph, px, py, pz, ry, max_h, max_w, style) in enumerate(photos):
        aspect = pw / ph
        w = max_w
        h = w / aspect
        if h > max_h:
            h = max_h
            w = h * aspect
        outer_w, outer_h = w + 0.35, h + 0.35
        nx, nz = math.sin(ry), math.cos(ry)
        fmat = brass if style == "brass" else walnut

        # Frame backing
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=t2b(px, py, pz), rotation=(0, 0, ry))
        bk = bpy.context.active_object; bk.name = f"Frame_{i}"
        bk.scale = (outer_w, 0.08, outer_h)
        bk.data.materials.append(fmat)

        # Archival mat board
        add_plane_uv(f"Mat_{i}", w + 0.22, h + 0.22, (px + nx*0.044, py, pz + nz*0.044), ry, matboard)

        # Photo canvas
        p_path = os.path.join(repo_root, "public", "photos", fname)
        pmat = make_image_mat(f"PhotoMat_{i}", p_path, roughness=0.52, emission_strength=0.14)
        add_plane_uv(f"Art_{i}", w, h, (px + nx*0.052, py, pz + nz*0.052), ry, pmat)

        # Dedicated gallery ceiling spotlight per canvas (real Cycles raytraced shadows & bounce!)
        add_spot_light(
            f"ArtSpot_{i}",
            (px + nx * 1.55, 4.45, pz + nz * 1.55),
            (px, py, pz),
            energy=140.0,
            color=(1.0, 0.91, 0.76),
            spot_deg=54,
            blend=0.55,
            radius=0.18
        )

    # Sky Portal Area Lights & Control Room Accent Lights
    lights = {
        "day": [],
        "evening": []
    }
    for idx, (x1, x2, z1, z2) in enumerate(sky_panels):
        cx, cz = (x1+x2)/2.0, (z1+z2)/2.0
        l = add_area_light(f"SkyArea_{idx}", (cx, 4.82, cz), (cx, 0.0, cz), 520.0, (1.0, 0.96, 0.89), x2-x1-0.4, z2-z1-0.4)
        lights["day"].append(l)

    hero_spot = add_spot_light("HeroSpot", (0, 4.65, -4.4), (0, 2.8, -7.95), 320.0, (1.0, 0.92, 0.77), spot_deg=60, blend=0.55, radius=0.22)
    mon_spot = add_spot_light("MonumentSpot", (1.6, 4.7, -0.5), (0, 1.85, -2.4), 260.0, (1.0, 0.91, 0.74), spot_deg=44, blend=0.5, radius=0.2)
    globe_spot = add_spot_light("GlobeSpot", (21.5, 4.7, 1.2), (19.8, 1.85, 0.0), 260.0, (0.92, 0.96, 1.0), spot_deg=46, blend=0.5, radius=0.2)
    add_area_light("CtrlArea1", (10.4, 3.4, 12.2), (10.4, 0.0, 13.8), 110.0, (0.58, 0.94, 0.92), 6.0, 1.8)
    add_area_light("CtrlArea2", (10.4, 2.8, 15.6), (10.4, 1.8, 16.5), 65.0, (0.48, 0.88, 0.86), 8.0, 1.0)

    # World shader
    world = bpy.data.worlds.new("MuseumWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs["Color"].default_value = (0.04, 0.038, 0.035, 1.0)
    bg.inputs["Strength"].default_value = 0.25

    return {"skylight_mat": skylight_mat, "sky_lights": lights["day"], "hero_spot": hero_spot, "mon_spot": mon_spot, "globe_spot": globe_spot}

def configure_cycles(samples, width, height):
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    scene.cycles.device = 'CPU'
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.035
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 4
    scene.cycles.transparent_max_bounces = 4
    scene.cycles.sample_clamp_indirect = 6.0
    try:
        scene.cycles.use_denoising = True
        scene.cycles.denoiser = 'OPENIMAGEDENOISE'
    except Exception:
        scene.cycles.use_denoising = False

    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = 90

    # AgX or Filmic realistic dynamic range tone mapping
    try:
        scene.view_settings.view_transform = 'AgX'
    except Exception:
        scene.view_settings.view_transform = 'Filmic'
    scene.view_settings.exposure = 0.15

def main():
    opts = parse_args()
    repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
    out_dir = os.path.join(repo_root, opts["out_dir"])
    models_dir = os.path.join(repo_root, opts["models_dir"])
    os.makedirs(out_dir, exist_ok=True)
    os.makedirs(models_dir, exist_ok=True)

    clear_scene()
    refs = build_museum(repo_root)
    configure_cycles(opts["samples"], opts["width"], opts["height"])

    if opts["mode"] in ("glb", "all"):
        # Export hero Friendship Monument as a reusable Blender-authored GLB asset
        bpy.ops.object.select_all(action='DESELECT')
        for obj in bpy.data.objects:
            if obj.name.startswith("Monument"):
                obj.select_set(True)
        glb_path = os.path.join(models_dir, "friendship_monument.glb")
        bpy.ops.export_scene.gltf(filepath=glb_path, use_selection=True, export_format='GLB')
        print("Exported GLB:", glb_path)

    if opts["mode"] in ("renders", "all"):
        cameras = [
            ("main_hall_day", (0.0, 2.0, 6.2), (0.0, 1.9, -6.5), 22, "day"),
            ("main_hall_evening", (0.0, 2.0, 6.2), (0.0, 1.9, -6.5), 22, "evening"),
            ("memory_wing", (12.4, 2.0, 3.8), (22.5, 1.65, -1.6), 21, "day"),
            ("control_room", (10.4, 2.05, 9.7), (10.4, 1.55, 16.5), 20, "evening"),
        ]
        scene = bpy.context.scene
        sky_bsdf = refs["skylight_mat"].node_tree.nodes["Principled BSDF"]

        for name, pos, target, lens, lighting in cameras:
            cam = make_camera(f"Cam_{name}", pos, target, lens_mm=lens)
            scene.camera = cam
            if lighting == "evening":
                for l in refs["sky_lights"]:
                    l.data.energy = 38.0
                set_input(sky_bsdf, ["Emission Strength"], 0.15)
                refs["hero_spot"].data.energy = 520.0
                refs["mon_spot"].data.energy = 420.0
                scene.view_settings.exposure = 0.05
            else:
                for l in refs["sky_lights"]:
                    l.data.energy = 520.0
                set_input(sky_bsdf, ["Emission Strength"], 4.8)
                refs["hero_spot"].data.energy = 320.0
                refs["mon_spot"].data.energy = 260.0
                scene.view_settings.exposure = 0.15

            out_path = os.path.join(out_dir, f"{name}.jpg")
            scene.render.filepath = out_path
            print(f"Rendering {name} ({opts['samples']} samples) -> {out_path}")
            bpy.ops.render.render(write_still=True)

if __name__ == "__main__":
    main()
