"""Anatomically Correct Stylized 3D Character Rigs & Procedural Acting (Blender bpy).

Local Coordinate System:
  +X = Character Right | +Y = Character Forward (face/nose/toes) | +Z = Character Up
Right-Hand Rule around +X for downward limbs (0, 0, -L):
  +rot_x swings limb FORWARD (+Y) | -rot_x swings limb BACKWARD (-Y)
Therefore:
  - Elbow (forearm) bends strictly FORWARD: rot_x >= 0.0
  - Knee (shin) bends strictly BACKWARD: rot_x <= 0.0
  - Head yaw is strictly clamped to [-55 deg, +55 deg] (never turns 180 deg backwards!)
"""

from __future__ import annotations

import math
from pathlib import Path
from typing import Any

import bpy

from scene_builder import make_material

MAX_HEAD_YAW_RAD = math.radians(55.0)
MAX_HEAD_PITCH_RAD = math.radians(30.0)


def _empty(name: str, loc: tuple[float, float, float], parent: bpy.types.Object | None = None) -> bpy.types.Object:
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=loc)
    emp = bpy.context.active_object
    emp.name = name
    emp.rotation_mode = "XYZ"
    if parent is not None:
        emp.parent = parent
    return emp


def _sculpted_box(
    name: str,
    size: tuple[float, float, float],
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    parent: bpy.types.Object,
    bevel_w: float = 0.025,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    obj.data.materials.append(mat)
    bev = obj.modifiers.new("Bevel", "BEVEL")
    bev.width = bevel_w
    bev.segments = 3
    bpy.ops.object.shade_smooth()
    obj.parent = parent
    return obj


def _sphere(
    name: str,
    scale: tuple[float, float, float],
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    parent: bpy.types.Object,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.5, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    obj.parent = parent
    return obj


def _cyl(
    name: str,
    radius: float,
    depth: float,
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    parent: bpy.types.Object,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    obj.parent = parent
    return obj


def _maybe_import_dropin_model(role: str) -> bpy.types.Object | None:
    """Optional hook: if blender_3d/models/<role>.glb|.fbx exists, import it cleanly."""
    models_dir = Path(__file__).resolve().parent / "models"
    for ext in (".glb", ".gltf", ".fbx"):
        cand = models_dir / f"{role}{ext}"
        if cand.exists():
            before = set(bpy.data.objects)
            if ext in (".glb", ".gltf"):
                bpy.ops.import_scene.gltf(filepath=str(cand))
            else:
                bpy.ops.import_scene.fbx(filepath=str(cand))
            added = [o for o in bpy.data.objects if o not in before and o.parent is None]
            if added:
                print(f"[character_rig] Loaded custom drop-in model for {role}: {cand.name}")
                return added[0]
    return None


def build_character_rig(role: str) -> dict[str, Any]:
    """Create a sculpted, distinct 3D humanoid rig with articulated face (`minh`, `landlady`, `neighbor`, `shadow`)."""
    _ = _maybe_import_dropin_model(role)  # reserved for future armature retargeting

    lip_mat = make_material(f"{role}Lips", (0.48, 0.24, 0.22, 1.0), roughness=0.45)
    teeth_mat = make_material(f"{role}Teeth", (0.93, 0.91, 0.86, 1.0), roughness=0.28)
    metal_mat = make_material(f"{role}Metal", (0.68, 0.70, 0.74, 1.0), roughness=0.28, metallic=0.85)

    if role == "minh":
        skin = make_material("MinhSkin", (0.79, 0.62, 0.51, 1.0), roughness=0.50)
        top = make_material("MinhJacket", (0.10, 0.12, 0.17, 1.0), roughness=0.72)
        accent = make_material("MinhTee", (0.76, 0.78, 0.80, 1.0), roughness=0.80)
        pants = make_material("MinhJeans", (0.06, 0.08, 0.14, 1.0), roughness=0.82)
        hair = make_material("MinhHair", (0.025, 0.025, 0.032, 1.0), roughness=0.40)
        shoe_mat = make_material("MinhShoes", (0.18, 0.18, 0.20, 1.0), roughness=0.55)
        eye_mat = make_material("MinhEyes", (0.95, 0.95, 0.97, 1.0), roughness=0.10)
        iris_mat = make_material("MinhIris", (0.15, 0.09, 0.06, 1.0), roughness=0.15)
        pupil_mat = make_material("MinhPupils", (0.02, 0.02, 0.03, 1.0), roughness=0.08)
        mouth_mat = make_material("MinhMouth", (0.16, 0.04, 0.05, 1.0), roughness=0.42)
        height_scale, shoulder_w, arm_len, leg_len = 1.0, 0.39, 0.56, 0.78
    elif role == "landlady":
        skin = make_material("LanSkin", (0.66, 0.53, 0.45, 1.0), roughness=0.68)
        top = make_material("LanBaBa", (0.22, 0.09, 0.10, 1.0), roughness=0.78)
        accent = make_material("LanCollar", (0.42, 0.33, 0.25, 1.0), roughness=0.78)
        pants = make_material("LanPants", (0.04, 0.04, 0.05, 1.0), roughness=0.85)
        hair = make_material("LanSilverHair", (0.56, 0.57, 0.60, 1.0), roughness=0.48)
        shoe_mat = make_material("LanShoes", (0.07, 0.05, 0.04, 1.0), roughness=0.68)
        eye_mat = make_material("LanEyes", (0.91, 0.89, 0.85, 1.0), roughness=0.14)
        iris_mat = make_material("LanIris", (0.18, 0.13, 0.09, 1.0), roughness=0.18)
        pupil_mat = make_material("LanPupils", (0.02, 0.02, 0.02, 1.0), roughness=0.10)
        mouth_mat = make_material("LanMouth", (0.14, 0.04, 0.04, 1.0), roughness=0.42)
        lip_mat = make_material("LanLips", (0.40, 0.19, 0.18, 1.0), roughness=0.52)
        height_scale, shoulder_w, arm_len, leg_len = 0.93, 0.34, 0.52, 0.74
    elif role == "neighbor":  # Hùng
        skin = make_material("HungSkin", (0.71, 0.54, 0.43, 1.0), roughness=0.58)
        top = make_material("HungJacket", (0.11, 0.21, 0.13, 1.0), roughness=0.75)
        accent = make_material("HungShirt", (0.18, 0.19, 0.21, 1.0), roughness=0.82)
        pants = make_material("HungPants", (0.09, 0.08, 0.07, 1.0), roughness=0.82)
        hair = make_material("HungHair", (0.03, 0.025, 0.02, 1.0), roughness=0.45)
        shoe_mat = make_material("HungShoes", (0.10, 0.10, 0.11, 1.0), roughness=0.65)
        eye_mat = make_material("HungEyes", (0.93, 0.93, 0.95, 1.0), roughness=0.12)
        iris_mat = make_material("HungIris", (0.12, 0.08, 0.05, 1.0), roughness=0.16)
        pupil_mat = make_material("HungPupils", (0.02, 0.02, 0.02, 1.0), roughness=0.08)
        mouth_mat = make_material("HungMouth", (0.16, 0.05, 0.05, 1.0), roughness=0.40)
        height_scale, shoulder_w, arm_len, leg_len = 1.04, 0.44, 0.58, 0.80
    else:  # shadow
        pitch = make_material("ShadowSkin", (0.012, 0.012, 0.018, 1.0), roughness=0.90)
        skin = top = accent = pants = hair = shoe_mat = mouth_mat = lip_mat = teeth_mat = metal_mat = pitch
        eye_mat = make_material(
            "ShadowGlowEye",
            (0.92, 0.97, 1.0, 1.0),
            roughness=0.1,
            **{"Emission Color": (0.75, 0.92, 1.0, 1.0), "Emission Strength": 18.0},
        )
        iris_mat = eye_mat
        pupil_mat = pitch
        height_scale, shoulder_w, arm_len, leg_len = 1.24, 0.43, 0.84, 0.96

    root = _empty(f"{role}_Root", (0.0, 0.0, -40.0))
    root.scale = (height_scale, height_scale, height_scale)

    pelvis = _empty(f"{role}_Pelvis", (0.0, 0.0, leg_len + 0.05), parent=root)
    hips_w = 0.27 if role == "landlady" else (0.31 if role == "neighbor" else 0.29)
    _sculpted_box(f"{role}_Hips", (hips_w, 0.19, 0.16), (0.0, 0.0, 0.0), pants, pelvis)
    _sculpted_box(f"{role}_Belt", (hips_w + 0.01, 0.20, 0.045), (0.0, 0.0, 0.07), shoe_mat, pelvis, bevel_w=0.01)

    torso = _empty(f"{role}_Torso", (0.0, 0.0, 0.08), parent=pelvis)
    _sculpted_box(f"{role}_Chest", (shoulder_w, 0.22, 0.44), (0.0, 0.0, 0.23), top, torso, bevel_w=0.04)
    _sculpted_box(f"{role}_InnerShirt", (0.13, 0.232, 0.36), (0.0, 0.01, 0.24), accent, torso, bevel_w=0.015)
    _cyl(f"{role}_Collar", 0.095, 0.06, (0.0, 0.0, 0.45), top, torso)

    # SOLID TAPERED NECK overlapping chest (Z=0.40) and head (Z=0.58) -> NEVER FLOATS!
    _cyl(f"{role}_Neck", 0.056 if role != "landlady" else 0.050, 0.20, (0.0, 0.0, 0.50), skin, torso)

    if role == "minh":
        _sculpted_box("minh_Backpack", (0.26, 0.13, 0.34), (0.0, -0.17, 0.24), pants, torso, bevel_w=0.03)
        _sculpted_box("minh_StrapL", (0.04, 0.24, 0.34), (-0.11, 0.01, 0.26), pants, torso, bevel_w=0.008)
        _sculpted_box("minh_StrapR", (0.04, 0.24, 0.34), (0.11, 0.01, 0.26), pants, torso, bevel_w=0.008)
        _sculpted_box("minh_Hood", (0.22, 0.13, 0.11), (0.0, -0.11, 0.44), top, torso, bevel_w=0.03)
        _sculpted_box("minh_ZipL", (0.012, 0.012, 0.36), (-0.066, 0.122, 0.24), metal_mat, torso, bevel_w=0.003)
        _sculpted_box("minh_ZipR", (0.012, 0.012, 0.36), (0.066, 0.122, 0.24), metal_mat, torso, bevel_w=0.003)
    elif role == "landlady":
        shawl_mat = make_material("LanShawl", (0.09, 0.07, 0.08, 1.0), roughness=0.86)
        _sculpted_box("lan_Shawl", (0.37, 0.245, 0.09), (0.0, -0.01, 0.40), shawl_mat, torso, bevel_w=0.025, rot=(0.0, 0.06, 0.0))
        for idx, bz in enumerate((0.36, 0.28, 0.20, 0.12)):
            _sphere(f"lan_Btn{idx}", (0.016, 0.012, 0.016), (0.0, 0.125, bz), accent, torso)
    elif role == "neighbor":
        _sculpted_box("hung_PocketL", (0.095, 0.022, 0.105), (-0.125, 0.115, 0.31), top, torso, bevel_w=0.008)
        _sculpted_box("hung_PocketR", (0.095, 0.022, 0.105), (0.125, 0.115, 0.31), top, torso, bevel_w=0.008)
    else:  # shadow tattered wisps
        for idx, (tx, ty, tilt) in enumerate(((-0.18, -0.08, 0.15), (0.18, -0.08, -0.15), (-0.11, -0.13, 0.08), (0.11, -0.13, -0.08))):
            _sculpted_box(f"shadow_Tatter{idx}", (0.065, 0.02, 0.28), (tx, ty, 0.16), top, torso, bevel_w=0.005, rot=(0.12, tilt, 0.0))

    head = _empty(f"{role}_Head", (0.0, 0.0, 0.56), parent=torso)
    if role == "minh":
        _sphere("minh_HeadMesh", (0.205, 0.235, 0.265), (0.0, 0.01, 0.11), skin, head)
        _sculpted_box("minh_Chin", (0.105, 0.11, 0.075), (0.0, 0.04, 0.028), skin, head, bevel_w=0.025)
    elif role == "landlady":
        _sphere("lan_HeadMesh", (0.19, 0.225, 0.255), (0.0, 0.01, 0.11), skin, head)
        _sphere("lan_CheekL", (0.062, 0.055, 0.045), (-0.066, 0.082, 0.092), skin, head)
        _sphere("lan_CheekR", (0.062, 0.055, 0.045), (0.066, 0.082, 0.092), skin, head)
        _sculpted_box("lan_Chin", (0.085, 0.095, 0.06), (0.0, 0.042, 0.022), skin, head, bevel_w=0.02)
    elif role == "neighbor":
        _sphere("hung_HeadMesh", (0.225, 0.245, 0.27), (0.0, 0.01, 0.11), skin, head)
        _sculpted_box("hung_JawBlock", (0.15, 0.145, 0.08), (0.0, 0.032, 0.030), skin, head, bevel_w=0.028)
        stubble = make_material("HungStubble", (0.34, 0.26, 0.22, 1.0), roughness=0.78)
        _sculpted_box("hung_Stubble", (0.125, 0.06, 0.05), (0.0, 0.088, 0.026), stubble, head, bevel_w=0.015)
    else:
        _sphere("shadow_HeadMesh", (0.175, 0.23, 0.305), (0.0, 0.01, 0.125), skin, head)

    # Nose bridge + nostrils/tip + ears
    nose_w = 0.034 if role == "neighbor" else 0.026
    _sculpted_box(f"{role}_Nose", (nose_w, 0.048, 0.058), (0.0, 0.126, 0.105), skin, head, bevel_w=0.01)
    _sphere(f"{role}_NoseTip", (nose_w + 0.008, 0.032, 0.024), (0.0, 0.140, 0.086), skin, head)
    _sphere(f"{role}_EarL", (0.024, 0.05, 0.075), (-0.108, 0.0, 0.11), skin, head)
    _sphere(f"{role}_EarR", (0.024, 0.05, 0.075), (0.108, 0.0, 0.11), skin, head)

    # Role-specific hair & eyewear
    if role == "minh":
        _sphere("minh_HairTop", (0.230, 0.255, 0.175), (0.0, -0.015, 0.198), hair, head)
        _sculpted_box("minh_BangL", (0.105, 0.075, 0.062), (-0.045, 0.102, 0.205), hair, head, bevel_w=0.02, rot=(0.24, 0.18, 0.0))
        _sculpted_box("minh_BangR", (0.095, 0.072, 0.058), (0.050, 0.100, 0.208), hair, head, bevel_w=0.02, rot=(0.22, -0.14, 0.0))
        _sculpted_box("minh_SideL", (0.035, 0.08, 0.11), (-0.102, 0.02, 0.145), hair, head, bevel_w=0.012)
        _sculpted_box("minh_SideR", (0.035, 0.08, 0.11), (0.102, 0.02, 0.145), hair, head, bevel_w=0.012)
    elif role == "neighbor":
        _sphere("hung_HairTop", (0.232, 0.245, 0.14), (0.0, -0.015, 0.205), hair, head)
        # Dual-rim glasses so Hùng's eyes & brows stay completely visible
        for side, sx in (("L", -0.048), ("R", 0.048)):
            _sculpted_box(f"hung_RimTop{side}", (0.062, 0.012, 0.007), (sx, 0.142, 0.157), shoe_mat, head, bevel_w=0.002)
            _sculpted_box(f"hung_RimBot{side}", (0.060, 0.012, 0.006), (sx, 0.142, 0.112), shoe_mat, head, bevel_w=0.002)
            _sculpted_box(f"hung_RimOut{side}", (0.007, 0.012, 0.048), (sx + (-0.028 if sx < 0 else 0.028), 0.142, 0.135), shoe_mat, head, bevel_w=0.002)
            _sculpted_box(f"hung_RimIn{side}", (0.007, 0.012, 0.048), (sx + (0.028 if sx < 0 else -0.028), 0.142, 0.135), shoe_mat, head, bevel_w=0.002)
            _sculpted_box(f"hung_Temple{side}", (0.006, 0.115, 0.006), (sx + (-0.032 if sx < 0 else 0.032), 0.082, 0.148), shoe_mat, head, bevel_w=0.002)
        _sculpted_box("hung_Bridge", (0.038, 0.012, 0.007), (0.0, 0.143, 0.144), shoe_mat, head, bevel_w=0.002)
    elif role == "landlady":
        _sphere("lan_HairL", (0.145, 0.23, 0.16), (-0.035, -0.012, 0.19), hair, head)
        _sphere("lan_HairR", (0.145, 0.23, 0.16), (0.035, -0.012, 0.19), hair, head)
        _sphere("lan_Bun", (0.115, 0.115, 0.115), (0.0, -0.145, 0.145), hair, head)
        pin_mat = make_material("LanHairpin", (0.28, 0.13, 0.05, 1.0), roughness=0.40)
        _cyl("lan_Hairpin", 0.006, 0.19, (0.0, -0.155, 0.155), pin_mat, head, rot=(0.0, 1.15, 0.15))

    # Eyes, irises, pupils, eyebrows, upper + lower eyelids on +Y face side
    _sphere(f"{role}_EyeL", (0.048, 0.028, 0.038), (-0.048, 0.114, 0.135), eye_mat, head)
    _sphere(f"{role}_EyeR", (0.048, 0.028, 0.038), (0.048, 0.114, 0.135), eye_mat, head)
    brow_l = None
    brow_r = None
    iris_l = None
    iris_r = None
    pupil_l = None
    pupil_r = None
    if role != "shadow":
        iris_l = _sphere(f"{role}_IrisL", (0.028, 0.016, 0.029), (-0.048, 0.123, 0.135), iris_mat, head)
        iris_r = _sphere(f"{role}_IrisR", (0.028, 0.016, 0.029), (0.048, 0.123, 0.135), iris_mat, head)
        pupil_l = _sphere(f"{role}_PupilL", (0.015, 0.014, 0.016), (-0.048, 0.128, 0.135), pupil_mat, head)
        pupil_r = _sphere(f"{role}_PupilR", (0.015, 0.014, 0.016), (0.048, 0.128, 0.135), pupil_mat, head)
        brow_l = _sculpted_box(f"{role}_BrowL", (0.054, 0.022, 0.013), (-0.048, 0.126, 0.168), hair, head, bevel_w=0.004)
        brow_r = _sculpted_box(f"{role}_BrowR", (0.054, 0.022, 0.013), (0.048, 0.126, 0.168), hair, head, bevel_w=0.004)
    lid_l = _sculpted_box(f"{role}_LidL", (0.054, 0.032, 0.038), (-0.048, 0.118, 0.153), skin, head, bevel_w=0.004)
    lid_r = _sculpted_box(f"{role}_LidR", (0.054, 0.032, 0.038), (0.048, 0.118, 0.153), skin, head, bevel_w=0.004)
    lid_l.scale[2] = 0.18
    lid_r.scale[2] = 0.18
    low_lid_l = _sculpted_box(f"{role}_LowLidL", (0.052, 0.030, 0.032), (-0.048, 0.118, 0.116), skin, head, bevel_w=0.004)
    low_lid_r = _sculpted_box(f"{role}_LowLidR", (0.052, 0.030, 0.032), (0.048, 0.118, 0.116), skin, head, bevel_w=0.004)
    low_lid_l.scale[2] = 0.16
    low_lid_r.scale[2] = 0.16

    jaw = _empty(f"{role}_Jaw", (0.0, 0.112, 0.048), parent=head)
    _sculpted_box(f"{role}_MouthMesh", (0.056, 0.024, 0.022), (0.0, 0.0, 0.0), mouth_mat, jaw, bevel_w=0.004)
    _sculpted_box(f"{role}_Teeth", (0.044, 0.014, 0.008), (0.0, 0.007, 0.005), teeth_mat, jaw, bevel_w=0.002)
    mouth_l = _sphere(f"{role}_MouthCornerL", (0.016, 0.018, 0.014), (-0.028, 0.116, 0.048), lip_mat, head)
    mouth_r = _sphere(f"{role}_MouthCornerR", (0.016, 0.018, 0.014), (0.028, 0.116, 0.048), lip_mat, head)

    # Arms + hands (elbow bends strictly forward with rot_x >= 0)
    arm_x = shoulder_w * 0.5 + 0.055
    arm_l = _empty(f"{role}_ArmL", (-arm_x, 0.0, 0.42), parent=torso)
    _sphere(f"{role}_ShoulderL", (0.11, 0.11, 0.11), (0.0, 0.0, 0.0), top, arm_l)
    _cyl(f"{role}_UpperArmL", 0.048, arm_len * 0.52, (0.0, 0.0, -arm_len * 0.26), top, arm_l)
    forearm_l = _empty(f"{role}_ForearmL", (0.0, 0.0, -arm_len * 0.52), parent=arm_l)
    _cyl(f"{role}_LowerArmL", 0.042, arm_len * 0.46, (0.0, 0.0, -arm_len * 0.23), skin, forearm_l)
    _sculpted_box(f"{role}_HandL", (0.06, 0.08, 0.09), (0.0, 0.01, -arm_len * 0.48), skin, forearm_l, bevel_w=0.015)
    if role == "neighbor":
        _cyl("hung_Watch", 0.047, 0.025, (0.0, 0.0, -arm_len * 0.39), metal_mat, forearm_l)
    elif role == "shadow":
        for ci, cx in enumerate((-0.022, -0.007, 0.007, 0.022)):
            _cyl(f"shadow_ClawL{ci}", 0.006, 0.10, (cx, 0.02, -arm_len * 0.56), skin, forearm_l, rot=(0.25, 0.0, 0.0))

    arm_r = _empty(f"{role}_ArmR", (arm_x, 0.0, 0.42), parent=torso)
    _sphere(f"{role}_ShoulderR", (0.11, 0.11, 0.11), (0.0, 0.0, 0.0), top, arm_r)
    _cyl(f"{role}_UpperArmR", 0.048, arm_len * 0.52, (0.0, 0.0, -arm_len * 0.26), top, arm_r)
    forearm_r = _empty(f"{role}_ForearmR", (0.0, 0.0, -arm_len * 0.52), parent=arm_r)
    _cyl(f"{role}_LowerArmR", 0.042, arm_len * 0.46, (0.0, 0.0, -arm_len * 0.23), skin, forearm_r)
    _sculpted_box(f"{role}_HandR", (0.06, 0.08, 0.09), (0.0, 0.01, -arm_len * 0.48), skin, forearm_r, bevel_w=0.015)
    if role == "shadow":
        for ci, cx in enumerate((-0.022, -0.007, 0.007, 0.022)):
            _cyl(f"shadow_ClawR{ci}", 0.006, 0.10, (cx, 0.02, -arm_len * 0.56), skin, forearm_r, rot=(0.25, 0.0, 0.0))

    # Legs + shoes pointing forward +Y (knee bends strictly backward with rot_x <= 0)
    leg_l = _empty(f"{role}_LegL", (-0.092, 0.0, 0.0), parent=pelvis)
    _cyl(f"{role}_ThighL", 0.062, leg_len * 0.52, (0.0, 0.0, -leg_len * 0.26), pants, leg_l)
    shin_l = _empty(f"{role}_ShinL", (0.0, 0.0, -leg_len * 0.52), parent=leg_l)
    _cyl(f"{role}_CalfL", 0.052, leg_len * 0.46, (0.0, 0.0, -leg_len * 0.23), pants, shin_l)
    _sculpted_box(f"{role}_ShoeL", (0.095, 0.20, 0.075), (0.0, 0.045, -leg_len * 0.48), shoe_mat, shin_l, bevel_w=0.015)

    leg_r = _empty(f"{role}_LegR", (0.092, 0.0, 0.0), parent=pelvis)
    _cyl(f"{role}_ThighR", 0.062, leg_len * 0.52, (0.0, 0.0, -leg_len * 0.26), pants, leg_r)
    shin_r = _empty(f"{role}_ShinR", (0.0, 0.0, -leg_len * 0.52), parent=leg_r)
    _cyl(f"{role}_CalfR", 0.052, leg_len * 0.46, (0.0, 0.0, -leg_len * 0.23), pants, shin_r)
    _sculpted_box(f"{role}_ShoeR", (0.095, 0.20, 0.075), (0.0, 0.045, -leg_len * 0.48), shoe_mat, shin_r, bevel_w=0.015)

    return {
        "role": role,
        "root": root,
        "pelvis": pelvis,
        "torso": torso,
        "head": head,
        "jaw": jaw,
        "brow_l": brow_l,
        "brow_r": brow_r,
        "iris_l": iris_l,
        "iris_r": iris_r,
        "pupil_l": pupil_l,
        "pupil_r": pupil_r,
        "lid_l": lid_l,
        "lid_r": lid_r,
        "low_lid_l": low_lid_l,
        "low_lid_r": low_lid_r,
        "mouth_l": mouth_l,
        "mouth_r": mouth_r,
        "arm_l": arm_l,
        "forearm_l": forearm_l,
        "arm_r": arm_r,
        "forearm_r": forearm_r,
        "leg_l": leg_l,
        "shin_l": shin_l,
        "leg_r": leg_r,
        "shin_r": shin_r,
        "base_pelvis_z": leg_len + 0.05,
    }


def _kf_rot(obj: bpy.types.Object, xyz: tuple[float, float, float], frame: int) -> None:
    obj.rotation_euler = xyz
    obj.keyframe_insert(data_path="rotation_euler", frame=frame)


def _kf_head(rig: dict[str, Any], pitch: float, roll: float, yaw: float, frame: int) -> None:
    """Strictly clamp head rotation so it NEVER twists unnaturally 180 degrees."""
    p = max(-MAX_HEAD_PITCH_RAD, min(MAX_HEAD_PITCH_RAD, pitch))
    r = max(-math.radians(20.0), min(math.radians(20.0), roll))
    y = max(-MAX_HEAD_YAW_RAD, min(MAX_HEAD_YAW_RAD, yaw))
    _kf_rot(rig["head"], (p, r, y), frame)


def _kf_loc(obj: bpy.types.Object, xyz: tuple[float, float, float], frame: int) -> None:
    obj.location = xyz
    obj.keyframe_insert(data_path="location", frame=frame)


def _reset_neutral_pose(rig: dict[str, Any], frame: int) -> None:
    """Explicitly reset every joint on scene entry so prior scene poses never bleed."""
    _kf_loc(rig["pelvis"], (0.0, 0.0, rig["base_pelvis_z"]), frame)
    for key in ("torso", "head", "arm_l", "forearm_l", "arm_r", "forearm_r", "leg_l", "shin_l", "leg_r", "shin_r"):
        _kf_rot(rig[key], (0.0, 0.0, 0.0), frame)


def enforce_linear_fcurves(obj: bpy.types.Object) -> None:
    """Force LINEAR keyframe interpolation on an object to eliminate Bezier overshoot across cuts."""
    if not obj or not obj.animation_data or not obj.animation_data.action:
        return
    for fc in obj.animation_data.action.fcurves:
        for kp in fc.keyframe_points:
            kp.interpolation = "LINEAR"


def resolve_scene_actor_paths(
    actor_actions: dict[str, dict[str, Any]],
    f_start: int,
    f_end: int,
    step: int,
) -> dict[str, list[tuple[int, tuple[float, float, float]]]]:
    """Per-frame 3D collision solver preventing any two active characters from intersecting."""
    active_roles = [r for r, spec in actor_actions.items() if spec.get("action", "hidden") != "hidden"]
    if not active_roles:
        return {}

    frames = list(range(f_start, f_end + 1, max(1, step)))
    if frames[-1] != f_end:
        frames.append(f_end)

    paths: dict[str, list[tuple[int, tuple[float, float, float]]]] = {r: [] for r in active_roles}
    denom = float(max(1, f_end - f_start))

    for f in frames:
        t = (f - f_start) / denom
        pos_map: dict[str, list[float]] = {}
        for r in active_roles:
            spec = actor_actions[r]
            s = spec.get("start_pos", (0.0, 0.0, 0.0))
            e = spec.get("end_pos", s)
            pos_map[r] = [
                float(s[0]) + (float(e[0]) - float(s[0])) * t,
                float(s[1]) + (float(e[1]) - float(s[1])) * t,
                float(s[2]) + (float(e[2]) - float(s[2])) * t,
            ]

        # Iterative pairwise separation on same floor (abs(dz) < 1.2m)
        for _ in range(3):
            for i in range(len(active_roles)):
                for j in range(i + 1, len(active_roles)):
                    r1, r2 = active_roles[i], active_roles[j]
                    p1, p2 = pos_map[r1], pos_map[r2]
                    if abs(p1[2] - p2[2]) >= 1.2:
                        continue
                    min_dist = 0.84 if ("shadow" in (r1, r2)) else 0.90
                    dx = p2[0] - p1[0]
                    dy = p2[1] - p1[1]
                    dist = math.hypot(dx, dy)
                    if dist < min_dist:
                        if dist < 1e-4:
                            ux, uy = 1.0, 0.0
                        else:
                            ux, uy = dx / dist, dy / dist
                        push = (min_dist - dist) * 0.52
                        p1[0] -= ux * push
                        p1[1] -= uy * push
                        p2[0] += ux * push
                        p2[1] += uy * push
                        # Keep actors inside boarding hallway X walls if in hallway
                        for p in (p1, p2):
                            if 18.0 <= p[1] <= 31.4 and p[0] <= 1.7:
                                p[0] = max(-1.45, min(1.45, p[0]))

        for r in active_roles:
            paths[r].append((f, (pos_map[r][0], pos_map[r][1], pos_map[r][2])))

    return paths


# expression -> (brow_dz, brow_inner_tilt_rad, lid_dz, low_lid_dz, low_lid_sz, pupil_scale, mouth_dx, mouth_dz)
FACIAL_EXPRESSIONS: dict[str, tuple[float, float, float, float, float, float, float, float]] = {
    "neutral": (0.0, 0.0, 0.0, 0.0, 0.16, 1.0, 0.0, 0.0),
    "skeptical": (0.004, 0.14, -0.005, 0.005, 0.34, 0.92, -0.002, -0.003),
    "worried": (0.010, -0.22, 0.004, -0.002, 0.14, 1.08, -0.003, -0.007),
    "stern": (-0.008, 0.26, -0.006, 0.004, 0.32, 0.88, -0.002, -0.006),
    "eerie_smile": (0.006, 0.06, -0.006, 0.008, 0.42, 0.72, 0.009, 0.010),
    "shocked": (0.016, -0.10, 0.011, -0.006, 0.08, 0.74, -0.004, -0.008),
    "terrified": (0.018, -0.26, 0.013, -0.007, 0.08, 0.65, -0.005, -0.011),
    "relieved": (0.007, -0.08, 0.0, 0.004, 0.26, 1.04, 0.006, 0.006),
}


def apply_facial_expression(rig: dict[str, Any], expression: str, f_start: int, f_end: int) -> None:
    """Animate eyebrows, upper/lower eyelids, pupils, and mouth corners for a readable expression."""
    preset = FACIAL_EXPRESSIONS.get(expression, FACIAL_EXPRESSIONS["neutral"])
    brow_dz, inner_tilt, lid_dz, low_dz, low_sz, p_scale, m_dx, m_dz = preset

    # Subtle asymmetry on skeptical expression (one brow arched higher!)
    l_brow_extra = 0.008 if expression == "skeptical" else 0.0
    l_tilt = inner_tilt if expression != "skeptical" else -0.14

    frames = (f_start, max(f_start, f_end - 1))
    for frame in frames:
        for side, sx, obj_key, tilt, extra in (
            ("L", -0.048, "brow_l", l_tilt, l_brow_extra),
            ("R", 0.048, "brow_r", -inner_tilt, 0.0),
        ):
            brow = rig.get(obj_key)
            if brow is not None:
                _kf_loc(brow, (sx, 0.126, 0.168 + brow_dz + extra), frame)
                _kf_rot(brow, (0.0, tilt, 0.0), frame)

        for sx, obj_key in ((-0.048, "lid_l"), (0.048, "lid_r")):
            lid = rig.get(obj_key)
            if lid is not None:
                lid.location = (sx, 0.118, 0.153 + lid_dz)
                lid.keyframe_insert(data_path="location", frame=frame)

        for sx, obj_key in ((-0.048, "low_lid_l"), (0.048, "low_lid_r")):
            llid = rig.get(obj_key)
            if llid is not None:
                llid.location = (sx, 0.118, 0.116 + low_dz)
                llid.keyframe_insert(data_path="location", frame=frame)
                llid.scale[2] = low_sz
                llid.keyframe_insert(data_path="scale", index=2, frame=frame)

        for obj_key in ("pupil_l", "pupil_r"):
            pup = rig.get(obj_key)
            if pup is not None:
                pup.scale = (p_scale, 1.0, p_scale)
                pup.keyframe_insert(data_path="scale", frame=frame)

        for sx_sign, obj_key in ((-1.0, "mouth_l"), (1.0, "mouth_r")):
            mc = rig.get(obj_key)
            if mc is not None:
                _kf_loc(mc, (sx_sign * (0.028 + m_dx), 0.116, 0.048 + m_dz), frame)


def apply_character_action(
    rig: dict[str, Any],
    spec: dict[str, Any],
    f_start: int,
    f_end: int,
    fps: int,
    resolved_path: list[tuple[int, tuple[float, float, float]]] | None = None,
) -> None:
    """Apply anatomically verified procedural acting across [f_start, f_end]."""
    action = spec.get("action", "hidden")
    root = rig["root"]
    if action == "hidden":
        _kf_loc(root, (0.0, 0.0, -40.0), f_start)
        _kf_loc(root, (0.0, 0.0, -40.0), f_end)
        return

    start_pos = tuple(float(v) for v in spec.get("start_pos", (0.0, 0.0, 0.0)))
    end_pos = tuple(float(v) for v in spec.get("end_pos", start_pos))
    yaw_rad = math.radians(float(spec.get("yaw_deg", 0.0)))

    if resolved_path:
        for rf, rpos in resolved_path:
            _kf_loc(root, rpos, rf)
    else:
        _kf_loc(root, start_pos, f_start)
        _kf_loc(root, end_pos, f_end)
    _kf_rot(root, (0.0, 0.0, yaw_rad), f_start)
    _kf_rot(root, (0.0, 0.0, yaw_rad), f_end)
    _reset_neutral_pose(rig, f_start)
    apply_facial_expression(rig, str(spec.get("expression", "neutral")), f_start, f_end)

    dur_frames = max(1, f_end - f_start)
    step = max(3, fps // 6)
    base_pz = rig["base_pelvis_z"]

    if action in ("walk_forward", "walk_fast"):
        cycles_per_sec = 1.15 if action == "walk_forward" else 1.75
        amp = 0.42 if action == "walk_forward" else 0.58
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            ph = t * cycles_per_sec * 2.0 * math.pi
            s = math.sin(ph)
            c = math.cos(ph)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz + 0.025 * abs(c)), f)
            _kf_rot(rig["torso"], (-0.04, 0.02 * s, 0.04 * c), f)
            _kf_rot(rig["leg_l"], (amp * s, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (-amp * s, 0.0, 0.0), f)
            # Knees bend BACKWARD (rot_x <= 0)!
            _kf_rot(rig["shin_l"], (-max(0.05, 0.55 * max(0.0, c)), 0.0, 0.0), f)
            _kf_rot(rig["shin_r"], (-max(0.05, 0.55 * max(0.0, -c)), 0.0, 0.0), f)
            _kf_rot(rig["arm_l"], (-0.55 * amp * s, 0.0, 0.0), f)
            _kf_rot(rig["arm_r"], (0.55 * amp * s, 0.0, 0.0), f)
            # Elbows bend FORWARD (rot_x >= 0)!
            _kf_rot(rig["forearm_l"], (0.28, 0.0, 0.0), f)
            _kf_rot(rig["forearm_r"], (0.28, 0.0, 0.0), f)
            _kf_head(rig, 0.0, 0.0, 0.16 * math.sin(t * 1.1), f)

    elif action == "freeze_stop":
        stop_f = f_start + min(12, dur_frames // 3)
        for f in range(f_start, f_end + 1, step):
            if f <= stop_f:
                t = (f - f_start) / float(fps)
                s = math.sin(t * 6.5)
                _kf_rot(rig["leg_l"], (0.25 * s, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (-0.25 * s, 0.0, 0.0), f)
                _kf_rot(rig["shin_l"], (-0.15, 0.0, 0.0), f)
                _kf_rot(rig["shin_r"], (-0.15, 0.0, 0.0), f)
                _kf_head(rig, 0.0, 0.0, 0.0, f)
            else:
                trem = 0.015 * math.sin((f - stop_f) * 0.8)
                _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz - 0.02), f)
                _kf_rot(rig["torso"], (-0.03, trem, 0.0), f)
                _kf_rot(rig["leg_l"], (0.05, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (-0.06, 0.0, 0.0), f)
                _kf_rot(rig["shin_l"], (-0.10, 0.0, 0.0), f)
                _kf_rot(rig["shin_r"], (-0.10, 0.0, 0.0), f)
                _kf_rot(rig["arm_l"], (0.18, 0.0, -0.05), f)
                _kf_rot(rig["arm_r"], (0.18, 0.0, 0.05), f)
                _kf_rot(rig["forearm_l"], (0.45, 0.0, 0.0), f)
                _kf_rot(rig["forearm_r"], (0.45, 0.0, 0.0), f)
                # Clamped slight nervous glance (32 deg, never 180 deg!)
                _kf_head(rig, -0.04, 0.0, math.radians(32.0), f)

    elif action == "slam_door_lock":
        mid = f_start + dur_frames // 2
        for f in range(f_start, f_end + 1, step):
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz - 0.02), f)
            _kf_rot(rig["leg_l"], (0.06, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (-0.08, 0.0, 0.0), f)
            _kf_rot(rig["shin_l"], (-0.12, 0.0, 0.0), f)
            _kf_rot(rig["shin_r"], (-0.12, 0.0, 0.0), f)
            # Arm reaches FORWARD (+X > 0) toward door, elbow bends FORWARD (+X >= 0)
            if f < mid:
                p = (f - f_start) / float(max(1, mid - f_start))
                _kf_rot(rig["arm_r"], (1.15 * p, 0.0, -0.10), f)
                _kf_rot(rig["forearm_r"], (0.45 * p, 0.0, 0.0), f)
            else:
                p = (f - mid) / float(max(1, f_end - mid))
                _kf_rot(rig["arm_r"], (0.95 - 0.25 * p, 0.0, 0.0), f)
                _kf_rot(rig["forearm_r"], (0.65, 0.0, 0.0), f)
            _kf_rot(rig["arm_l"], (0.25, 0.0, -0.08), f)
            _kf_rot(rig["forearm_l"], (0.40, 0.0, 0.0), f)
            _kf_rot(rig["torso"], (-0.06, 0.0, -0.08), f)
            _kf_head(rig, -0.05, 0.0, 0.08, f)

    elif action == "lean_door_relief":
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            breath = math.sin(t * 2.4)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz - 0.02), f)
            _kf_rot(rig["torso"], (0.08 + 0.02 * breath, 0.0, 0.0), f)
            _kf_head(rig, 0.14 + 0.04 * breath, 0.0, 0.0, f)
            _kf_rot(rig["arm_l"], (-0.08, 0.0, -0.06), f)
            _kf_rot(rig["arm_r"], (-0.08, 0.0, 0.06), f)
            _kf_rot(rig["forearm_l"], (0.25, 0.0, 0.0), f)
            _kf_rot(rig["forearm_r"], (0.25, 0.0, 0.0), f)
            _kf_rot(rig["leg_l"], (0.08, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (-0.06, 0.0, 0.0), f)

    elif action in ("sit_desk_work", "sit_bed_wake"):
        # Seated pose: thighs raised forward (+1.45), knees bent down (-1.45)!
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            _kf_loc(rig["pelvis"], (0.0, 0.0, 0.48), f)
            _kf_rot(rig["leg_l"], (1.42, 0.0, 0.06), f)
            _kf_rot(rig["leg_r"], (1.42, 0.0, -0.06), f)
            _kf_rot(rig["shin_l"], (-1.42, 0.0, 0.0), f)
            _kf_rot(rig["shin_r"], (-1.42, 0.0, 0.0), f)
            if action == "sit_desk_work":
                _kf_rot(rig["torso"], (-0.10, 0.0, 0.0), f)
                _kf_rot(rig["arm_l"], (0.65, 0.0, 0.08), f)
                _kf_rot(rig["arm_r"], (0.65, 0.0, -0.08), f)
                _kf_rot(rig["forearm_l"], (0.85, 0.0, 0.0), f)
                _kf_rot(rig["forearm_r"], (0.85, 0.0, 0.0), f)
                _kf_head(rig, -0.18, 0.0, 0.08 * math.sin(t * 1.2), f)
            else:
                # Startle awake sitting upright on edge of bed
                _kf_rot(rig["torso"], (-0.04 + 0.04 * math.sin(t * 3.0), 0.0, 0.0), f)
                _kf_rot(rig["arm_l"], (0.45, 0.0, -0.12), f)
                _kf_rot(rig["arm_r"], (0.45, 0.0, 0.12), f)
                _kf_rot(rig["forearm_l"], (0.75, 0.0, 0.0), f)
                _kf_rot(rig["forearm_r"], (0.75, 0.0, 0.0), f)
                _kf_head(rig, 0.02, 0.0, 0.35 * math.sin(t * 1.3), f)

    elif action == "peek_window":
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz - 0.02), f)
            _kf_rot(rig["torso"], (-0.14, 0.0, 0.0), f)
            _kf_rot(rig["arm_r"], (0.85, 0.0, -0.15), f)
            _kf_rot(rig["forearm_r"], (0.65, 0.0, 0.0), f)
            _kf_rot(rig["arm_l"], (0.20, 0.0, -0.05), f)
            _kf_rot(rig["forearm_l"], (0.35, 0.0, 0.0), f)
            _kf_head(rig, 0.05, 0.0, 0.12 * math.sin(t * 1.5), f)

    elif action == "upstairs_emerge":
        walk_end = f_start + min(26, dur_frames // 2)
        for f in range(f_start, f_end + 1, step):
            if f <= walk_end:
                t = (f - f_start) / float(fps)
                s = math.sin(t * 6.0)
                _kf_rot(rig["leg_l"], (0.28 * s, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (-0.28 * s, 0.0, 0.0), f)
                _kf_rot(rig["shin_l"], (-0.15, 0.0, 0.0), f)
                _kf_rot(rig["shin_r"], (-0.15, 0.0, 0.0), f)
                _kf_rot(rig["torso"], (-0.05, 0.0, 0.0), f)
            else:
                _kf_rot(rig["leg_l"], (0.0, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (0.0, 0.0, 0.0), f)
                _kf_rot(rig["torso"], (-0.12, 0.0, 0.0), f)
                _kf_head(rig, -0.22, 0.0, 0.05 * math.sin((f - walk_end) * 0.1), f)
            _kf_rot(rig["arm_l"], (0.22, 0.0, -0.05), f)
            _kf_rot(rig["arm_r"], (0.22, 0.0, 0.05), f)
            _kf_rot(rig["forearm_l"], (0.35, 0.0, 0.0), f)
            _kf_rot(rig["forearm_r"], (0.35, 0.0, 0.0), f)

    elif action in ("stalk_peek", "loom_behind_reach"):
        for f in range(f_start, f_end + 1, step):
            p = (f - f_start) / float(dur_frames)
            t = (f - f_start) / float(fps)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz), f)
            if action == "stalk_peek":
                _kf_rot(rig["torso"], (-0.06, 0.14 * math.sin(p * math.pi), 0.0), f)
                _kf_head(rig, -0.05, 0.18 * math.sin(t * 1.4), 0.0, f)
                _kf_rot(rig["arm_l"], (0.10, 0.0, -0.06), f)
                _kf_rot(rig["arm_r"], (0.10, 0.0, 0.06), f)
            else:
                # Raise elongated right arm FORWARD (+X > 0) toward Minh's shoulder!
                _kf_rot(rig["torso"], (-0.14, 0.0, 0.08), f)
                _kf_head(rig, -0.15, 0.12, 0.0, f)
                _kf_rot(rig["arm_r"], (1.28 * min(1.0, p * 1.4), 0.0, -0.12), f)
                _kf_rot(rig["forearm_r"], (0.32, 0.0, 0.0), f)
                _kf_rot(rig["arm_l"], (0.45 * p, 0.0, -0.08), f)
                _kf_rot(rig["forearm_l"], (0.25, 0.0, 0.0), f)

    elif action == "point_warning":
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz), f)
            _kf_rot(rig["torso"], (-0.04, 0.0, 0.05), f)
            _kf_rot(rig["arm_r"], (1.15 + 0.08 * math.sin(t * 3.0), 0.0, -0.08), f)
            _kf_rot(rig["forearm_r"], (0.18, 0.0, 0.0), f)
            _kf_rot(rig["arm_l"], (0.15, 0.0, -0.06), f)
            _kf_rot(rig["forearm_l"], (0.35, 0.0, 0.0), f)
            _kf_head(rig, 0.02, 0.0, 0.12 * math.sin(t * 1.8), f)

    else:  # stand_talk / terrified_step_back
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz), f)
            _kf_rot(rig["torso"], (-0.03 + 0.02 * math.sin(t * 1.8), 0.02 * math.sin(t * 1.1), 0.0), f)
            _kf_head(rig, 0.04 * math.sin(t * 3.1), 0.04 * math.sin(t * 1.7), 0.10 * math.sin(t * 0.9), f)
            _kf_rot(rig["arm_l"], (0.25 + 0.12 * math.sin(t * 2.5), 0.0, -0.06), f)
            _kf_rot(rig["arm_r"], (0.30 + 0.15 * math.cos(t * 2.8), 0.0, 0.08), f)
            _kf_rot(rig["forearm_l"], (0.45, 0.0, 0.0), f)
            _kf_rot(rig["forearm_r"], (0.55, 0.0, 0.0), f)


def apply_audio_lipsync_and_blinks(
    rig: dict[str, Any],
    line_segments: list[dict[str, Any]],
    total_frames: int,
    fps: int,
) -> None:
    jaw = rig["jaw"]
    jaw.scale = (1.0, 1.0, 0.35)
    jaw.keyframe_insert(data_path="scale", frame=1)

    for seg in line_segments:
        f0 = int(seg["frame_start"])
        curve: list[float] = seg["rms_curve"]
        for i, rms in enumerate(curve):
            f = min(total_frames, max(1, f0 + i))
            jaw.scale = (1.0, 1.0, 0.35 + min(1.0, rms) * 1.85)
            jaw.keyframe_insert(data_path="scale", frame=f)
        end_f = min(total_frames, f0 + len(curve) + 1)
        jaw.scale = (1.0, 1.0, 0.35)
        jaw.keyframe_insert(data_path="scale", frame=end_f)

    lid_l = rig["lid_l"]
    lid_r = rig["lid_r"]
    blink_interval = max(45, int(fps * 3.2))
    offset = 17 if rig["role"] == "minh" else 39
    for bf in range(offset, total_frames - 4, blink_interval):
        for lid in (lid_l, lid_r):
            lid.scale[2] = 0.18
            lid.keyframe_insert(data_path="scale", index=2, frame=bf)
            lid.scale[2] = 0.95
            lid.keyframe_insert(data_path="scale", index=2, frame=bf + 2)
            lid.scale[2] = 0.18
            lid.keyframe_insert(data_path="scale", index=2, frame=bf + 4)
