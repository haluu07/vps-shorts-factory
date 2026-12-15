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
    """Create a sculpted, gap-free stylized 3D humanoid rig (`minh`, `landlady`, `neighbor`, `shadow`)."""
    _ = _maybe_import_dropin_model(role)  # reserved for future armature retargeting

    if role == "minh":
        skin = make_material("MinhSkin", (0.78, 0.61, 0.50, 1.0), roughness=0.52)
        top = make_material("MinhJacket", (0.10, 0.11, 0.15, 1.0), roughness=0.75)
        accent = make_material("MinhTee", (0.58, 0.60, 0.65, 1.0), roughness=0.80)
        pants = make_material("MinhJeans", (0.06, 0.08, 0.13, 1.0), roughness=0.82)
        hair = make_material("MinhHair", (0.025, 0.025, 0.03, 1.0), roughness=0.42)
        shoe_mat = make_material("MinhShoes", (0.15, 0.15, 0.17, 1.0), roughness=0.6)
        eye_mat = make_material("MinhEyes", (0.94, 0.94, 0.96, 1.0), roughness=0.12)
        pupil_mat = make_material("MinhPupils", (0.03, 0.03, 0.04, 1.0), roughness=0.1)
        mouth_mat = make_material("MinhMouth", (0.20, 0.06, 0.06, 1.0), roughness=0.4)
        height_scale, shoulder_w, arm_len, leg_len = 1.0, 0.40, 0.56, 0.78
    elif role == "landlady":
        skin = make_material("LanSkin", (0.68, 0.55, 0.47, 1.0), roughness=0.62)
        top = make_material("LanBaBa", (0.16, 0.09, 0.06, 1.0), roughness=0.80)
        accent = make_material("LanCollar", (0.24, 0.15, 0.10, 1.0), roughness=0.80)
        pants = make_material("LanPants", (0.04, 0.04, 0.05, 1.0), roughness=0.85)
        hair = make_material("LanSilverHair", (0.52, 0.53, 0.56, 1.0), roughness=0.52)
        shoe_mat = make_material("LanShoes", (0.06, 0.04, 0.03, 1.0), roughness=0.7)
        eye_mat = make_material("LanEyes", (0.90, 0.88, 0.84, 1.0), roughness=0.15)
        pupil_mat = make_material("LanPupils", (0.02, 0.02, 0.02, 1.0), roughness=0.1)
        mouth_mat = make_material("LanMouth", (0.16, 0.04, 0.04, 1.0), roughness=0.4)
        height_scale, shoulder_w, arm_len, leg_len = 0.94, 0.35, 0.52, 0.74
    elif role == "neighbor":  # Hùng
        skin = make_material("HungSkin", (0.74, 0.58, 0.47, 1.0), roughness=0.55)
        top = make_material("HungJacket", (0.08, 0.16, 0.12, 1.0), roughness=0.76)
        accent = make_material("HungShirt", (0.20, 0.22, 0.24, 1.0), roughness=0.82)
        pants = make_material("HungPants", (0.08, 0.07, 0.06, 1.0), roughness=0.82)
        hair = make_material("HungHair", (0.03, 0.025, 0.02, 1.0), roughness=0.45)
        shoe_mat = make_material("HungShoes", (0.10, 0.10, 0.11, 1.0), roughness=0.65)
        eye_mat = make_material("HungEyes", (0.92, 0.92, 0.94, 1.0), roughness=0.14)
        pupil_mat = make_material("HungPupils", (0.03, 0.03, 0.03, 1.0), roughness=0.1)
        mouth_mat = make_material("HungMouth", (0.18, 0.05, 0.05, 1.0), roughness=0.4)
        height_scale, shoulder_w, arm_len, leg_len = 1.03, 0.43, 0.57, 0.80
    else:  # shadow
        pitch = make_material("ShadowSkin", (0.015, 0.015, 0.02, 1.0), roughness=0.85)
        skin = top = accent = pants = hair = shoe_mat = mouth_mat = pitch
        eye_mat = make_material(
            "ShadowGlowEye",
            (0.95, 0.95, 1.0, 1.0),
            roughness=0.1,
            **{"Emission Color": (0.85, 0.92, 1.0, 1.0), "Emission Strength": 15.0},
        )
        pupil_mat = eye_mat
        height_scale, shoulder_w, arm_len, leg_len = 1.24, 0.44, 0.84, 0.96

    root = _empty(f"{role}_Root", (0.0, 0.0, -40.0))
    root.scale = (height_scale, height_scale, height_scale)

    pelvis = _empty(f"{role}_Pelvis", (0.0, 0.0, leg_len + 0.05), parent=root)
    _sculpted_box(f"{role}_Hips", (0.29, 0.19, 0.16), (0.0, 0.0, 0.0), pants, pelvis)
    _sculpted_box(f"{role}_Belt", (0.30, 0.20, 0.045), (0.0, 0.0, 0.07), shoe_mat, pelvis, bevel_w=0.01)

    torso = _empty(f"{role}_Torso", (0.0, 0.0, 0.08), parent=pelvis)
    _sculpted_box(f"{role}_Chest", (shoulder_w, 0.22, 0.44), (0.0, 0.0, 0.23), top, torso, bevel_w=0.04)
    # Inner shirt & jacket collar for depth
    _sculpted_box(f"{role}_InnerShirt", (0.14, 0.23, 0.36), (0.0, 0.01, 0.24), accent, torso, bevel_w=0.015)
    _cyl(f"{role}_Collar", 0.095, 0.06, (0.0, 0.0, 0.45), top, torso)

    # SOLID TAPERED NECK overlapping chest (Z=0.40) and head (Z=0.58) -> NEVER FLOATS!
    _cyl(f"{role}_Neck", 0.058, 0.20, (0.0, 0.0, 0.50), skin, torso)

    if role == "minh":
        _sculpted_box("minh_Backpack", (0.26, 0.13, 0.34), (0.0, -0.17, 0.24), pants, torso, bevel_w=0.03)
        _sculpted_box("minh_Hood", (0.22, 0.13, 0.11), (0.0, -0.11, 0.44), top, torso, bevel_w=0.03)

    head = _empty(f"{role}_Head", (0.0, 0.0, 0.56), parent=torso)
    # Sculpted cranium + jaw base
    _sphere(f"{role}_HeadMesh", (0.22, 0.24, 0.27), (0.0, 0.01, 0.11), skin, head)
    # Nose bridge + ears
    _sculpted_box(f"{role}_Nose", (0.028, 0.045, 0.055), (0.0, 0.128, 0.105), skin, head, bevel_w=0.01)
    _sphere(f"{role}_EarL", (0.025, 0.05, 0.075), (-0.11, 0.0, 0.11), skin, head)
    _sphere(f"{role}_EarR", (0.025, 0.05, 0.075), (0.11, 0.0, 0.11), skin, head)

    # Hair layers
    if role == "minh":
        _sphere("minh_HairTop", (0.245, 0.26, 0.18), (0.0, -0.01, 0.20), hair, head)
        _sculpted_box("minh_Bangs", (0.18, 0.07, 0.06), (0.0, 0.10, 0.21), hair, head, bevel_w=0.02, rot=(0.25, 0.0, 0.0))
    elif role == "neighbor":
        _sphere("hung_HairTop", (0.24, 0.25, 0.16), (0.0, -0.01, 0.20), hair, head)
        _sculpted_box("hung_Glasses", (0.16, 0.02, 0.04), (0.0, 0.135, 0.135), shoe_mat, head, bevel_w=0.005)
    elif role == "landlady":
        _sphere("lan_HairTop", (0.235, 0.25, 0.17), (0.0, -0.01, 0.19), hair, head)
        _sphere("lan_Bun", (0.11, 0.11, 0.11), (0.0, -0.14, 0.15), hair, head)

    # Eyes, pupils, eyebrows, eyelids on +Y face side
    _sphere(f"{role}_EyeL", (0.046, 0.026, 0.038), (-0.048, 0.115, 0.135), eye_mat, head)
    _sphere(f"{role}_EyeR", (0.046, 0.026, 0.038), (0.048, 0.115, 0.135), eye_mat, head)
    if role != "shadow":
        _sphere(f"{role}_PupilL", (0.021, 0.018, 0.024), (-0.048, 0.126, 0.135), pupil_mat, head)
        _sphere(f"{role}_PupilR", (0.021, 0.018, 0.024), (0.048, 0.126, 0.135), pupil_mat, head)
        _sculpted_box(f"{role}_BrowL", (0.048, 0.02, 0.012), (-0.048, 0.126, 0.168), hair, head, bevel_w=0.004)
        _sculpted_box(f"{role}_BrowR", (0.048, 0.02, 0.012), (0.048, 0.126, 0.168), hair, head, bevel_w=0.004)
    lid_l = _sculpted_box(f"{role}_LidL", (0.052, 0.03, 0.04), (-0.048, 0.118, 0.155), skin, head, bevel_w=0.004)
    lid_r = _sculpted_box(f"{role}_LidR", (0.052, 0.03, 0.04), (0.048, 0.118, 0.155), skin, head, bevel_w=0.004)
    lid_l.scale[2] = 0.004
    lid_r.scale[2] = 0.004

    jaw = _empty(f"{role}_Jaw", (0.0, 0.112, 0.048), parent=head)
    _sculpted_box(f"{role}_MouthMesh", (0.062, 0.025, 0.020), (0.0, 0.0, 0.0), mouth_mat, jaw, bevel_w=0.004)

    # Arms + hands (elbow bends strictly forward with rot_x >= 0)
    arm_x = shoulder_w * 0.5 + 0.055
    arm_l = _empty(f"{role}_ArmL", (-arm_x, 0.0, 0.42), parent=torso)
    _sphere(f"{role}_ShoulderL", (0.11, 0.11, 0.11), (0.0, 0.0, 0.0), top, arm_l)
    _cyl(f"{role}_UpperArmL", 0.048, arm_len * 0.52, (0.0, 0.0, -arm_len * 0.26), top, arm_l)
    forearm_l = _empty(f"{role}_ForearmL", (0.0, 0.0, -arm_len * 0.52), parent=arm_l)
    _cyl(f"{role}_LowerArmL", 0.042, arm_len * 0.46, (0.0, 0.0, -arm_len * 0.23), skin, forearm_l)
    _sculpted_box(f"{role}_HandL", (0.06, 0.08, 0.09), (0.0, 0.01, -arm_len * 0.48), skin, forearm_l, bevel_w=0.015)

    arm_r = _empty(f"{role}_ArmR", (arm_x, 0.0, 0.42), parent=torso)
    _sphere(f"{role}_ShoulderR", (0.11, 0.11, 0.11), (0.0, 0.0, 0.0), top, arm_r)
    _cyl(f"{role}_UpperArmR", 0.048, arm_len * 0.52, (0.0, 0.0, -arm_len * 0.26), top, arm_r)
    forearm_r = _empty(f"{role}_ForearmR", (0.0, 0.0, -arm_len * 0.52), parent=arm_r)
    _cyl(f"{role}_LowerArmR", 0.042, arm_len * 0.46, (0.0, 0.0, -arm_len * 0.23), skin, forearm_r)
    _sculpted_box(f"{role}_HandR", (0.06, 0.08, 0.09), (0.0, 0.01, -arm_len * 0.48), skin, forearm_r, bevel_w=0.015)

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
        "lid_l": lid_l,
        "lid_r": lid_r,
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
            lid.scale[2] = 0.004
            lid.keyframe_insert(data_path="scale", index=2, frame=bf)
            lid.scale[2] = 0.050
            lid.keyframe_insert(data_path="scale", index=2, frame=bf + 2)
            lid.scale[2] = 0.004
            lid.keyframe_insert(data_path="scale", index=2, frame=bf + 4)
