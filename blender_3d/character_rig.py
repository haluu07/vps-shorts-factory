"""Articulated Stylized 3D Character Rigs, Procedural Acting & Audio Lip-Sync (Blender bpy).

All rigs face +Y locally when yaw = 0.0, with feet grounded at local Z = 0.0.
"""

from __future__ import annotations

import math
from typing import Any

import bpy

from scene_builder import make_material


def _empty(name: str, loc: tuple[float, float, float], parent: bpy.types.Object | None = None) -> bpy.types.Object:
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=loc)
    emp = bpy.context.active_object
    emp.name = name
    emp.rotation_mode = "XYZ"
    if parent is not None:
        emp.parent = parent
    return emp


def _limb_box(
    name: str,
    size: tuple[float, float, float],
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    parent: bpy.types.Object,
    bevel_w: float = 0.025,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    obj.data.materials.append(mat)
    bev = obj.modifiers.new("Bevel", "BEVEL")
    bev.width = bevel_w
    bev.segments = 2
    obj.parent = parent
    return obj


def _sphere(
    name: str,
    scale: tuple[float, float, float],
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    parent: bpy.types.Object,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.5, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    obj.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    obj.parent = parent
    return obj


def build_character_rig(role: str) -> dict[str, Any]:
    """Create a stylized articulated 3D humanoid rig (`minh`, `landlady`, `shadow`)."""
    if role == "minh":
        skin = make_material("MinhSkin", (0.76, 0.60, 0.49, 1.0), roughness=0.55)
        top = make_material("MinhHoodie", (0.09, 0.10, 0.13, 1.0), roughness=0.78)
        pants = make_material("MinhJeans", (0.06, 0.08, 0.12, 1.0), roughness=0.82)
        hair = make_material("MinhHair", (0.025, 0.025, 0.03, 1.0), roughness=0.45)
        eye_mat = make_material("MinhEyes", (0.92, 0.92, 0.94, 1.0), roughness=0.15)
        pupil_mat = make_material("MinhPupils", (0.03, 0.03, 0.04, 1.0), roughness=0.1)
        mouth_mat = make_material("MinhMouth", (0.18, 0.05, 0.05, 1.0), roughness=0.4)
        height_scale = 1.0
        shoulder_w = 0.42
        arm_len = 0.56
        leg_len = 0.78
    elif role == "landlady":
        skin = make_material("LanSkin", (0.68, 0.56, 0.48, 1.0), roughness=0.65)
        top = make_material("LanBaBa", (0.14, 0.09, 0.06, 1.0), roughness=0.82)
        pants = make_material("LanPants", (0.04, 0.04, 0.05, 1.0), roughness=0.85)
        hair = make_material("LanSilverHair", (0.48, 0.49, 0.52, 1.0), roughness=0.55)
        eye_mat = make_material("LanEyes", (0.90, 0.88, 0.84, 1.0), roughness=0.15)
        pupil_mat = make_material("LanPupils", (0.02, 0.02, 0.02, 1.0), roughness=0.1)
        mouth_mat = make_material("LanMouth", (0.16, 0.04, 0.04, 1.0), roughness=0.4)
        height_scale = 0.94
        shoulder_w = 0.36
        arm_len = 0.52
        leg_len = 0.74
    else:  # shadow
        pitch = make_material("ShadowSkin", (0.015, 0.015, 0.02, 1.0), roughness=0.85)
        skin = pitch
        top = pitch
        pants = pitch
        hair = pitch
        eye_mat = make_material(
            "ShadowGlowEye",
            (0.95, 0.95, 1.0, 1.0),
            roughness=0.1,
            **{"Emission Color": (0.85, 0.92, 1.0, 1.0), "Emission Strength": 14.0},
        )
        pupil_mat = eye_mat
        mouth_mat = pitch
        height_scale = 1.24
        shoulder_w = 0.44
        arm_len = 0.82
        leg_len = 0.96

    root = _empty(f"{role}_Root", (0.0, 0.0, -40.0))
    root.scale = (height_scale, height_scale, height_scale)

    pelvis = _empty(f"{role}_Pelvis", (0.0, 0.0, leg_len + 0.06), parent=root)
    _limb_box(f"{role}_HipsMesh", (0.30, 0.20, 0.16), (0.0, 0.0, 0.0), pants, pelvis)

    torso = _empty(f"{role}_Torso", (0.0, 0.0, 0.08), parent=pelvis)
    _limb_box(f"{role}_ChestMesh", (shoulder_w, 0.22, 0.46), (0.0, 0.0, 0.24), top, torso)
    if role == "minh":
        # Backpack + hood silhouette
        _limb_box("minh_Backpack", (0.28, 0.14, 0.36), (0.0, -0.17, 0.24), pants, torso)
        _limb_box("minh_Hood", (0.24, 0.14, 0.12), (0.0, -0.10, 0.48), top, torso)

    head = _empty(f"{role}_Head", (0.0, 0.0, 0.50), parent=torso)
    _sphere(f"{role}_HeadMesh", (0.25, 0.27, 0.30), (0.0, 0.0, 0.15), skin, head)

    if role == "minh":
        _sphere("minh_HairCap", (0.27, 0.28, 0.18), (0.0, -0.02, 0.24), hair, head)
    elif role == "landlady":
        _sphere("lan_HairCap", (0.26, 0.27, 0.17), (0.0, -0.02, 0.23), hair, head)
        _sphere("lan_Bun", (0.12, 0.12, 0.12), (0.0, -0.15, 0.18), hair, head)

    # Eyes + eyelids on +Y side
    _sphere(f"{role}_EyeL", (0.055, 0.03, 0.048), (-0.055, 0.12, 0.17), eye_mat, head)
    _sphere(f"{role}_EyeR", (0.055, 0.03, 0.048), (0.055, 0.12, 0.17), eye_mat, head)
    if role != "shadow":
        _sphere(f"{role}_PupilL", (0.024, 0.02, 0.028), (-0.055, 0.132, 0.17), pupil_mat, head)
        _sphere(f"{role}_PupilR", (0.024, 0.02, 0.028), (0.055, 0.132, 0.17), pupil_mat, head)
    lid_l = _limb_box(f"{role}_LidL", (0.06, 0.035, 0.045), (-0.055, 0.124, 0.195), skin, head, bevel_w=0.005)
    lid_r = _limb_box(f"{role}_LidR", (0.06, 0.035, 0.045), (0.055, 0.124, 0.195), skin, head, bevel_w=0.005)
    lid_l.scale[2] = 0.005
    lid_r.scale[2] = 0.005

    # Articulated Jaw/Mouth for audio-driven lip-sync
    jaw = _empty(f"{role}_Jaw", (0.0, 0.115, 0.075), parent=head)
    _limb_box(f"{role}_MouthMesh", (0.075, 0.03, 0.025), (0.0, 0.0, 0.0), mouth_mat, jaw, bevel_w=0.004)

    # Arms (Left & Right)
    arm_x = shoulder_w * 0.5 + 0.065
    arm_l = _empty(f"{role}_ArmL", (-arm_x, 0.0, 0.44), parent=torso)
    _limb_box(f"{role}_UpperArmL", (0.10, 0.10, arm_len * 0.52), (0.0, 0.0, -arm_len * 0.26), top, arm_l)
    forearm_l = _empty(f"{role}_ForearmL", (0.0, 0.0, -arm_len * 0.52), parent=arm_l)
    _limb_box(f"{role}_LowerArmL", (0.085, 0.085, arm_len * 0.48), (0.0, 0.0, -arm_len * 0.24), skin, forearm_l)

    arm_r = _empty(f"{role}_ArmR", (arm_x, 0.0, 0.44), parent=torso)
    _limb_box(f"{role}_UpperArmR", (0.10, 0.10, arm_len * 0.52), (0.0, 0.0, -arm_len * 0.26), top, arm_r)
    forearm_r = _empty(f"{role}_ForearmR", (0.0, 0.0, -arm_len * 0.52), parent=arm_r)
    _limb_box(f"{role}_LowerArmR", (0.085, 0.085, arm_len * 0.48), (0.0, 0.0, -arm_len * 0.24), skin, forearm_r)

    # Legs (Left & Right)
    leg_l = _empty(f"{role}_LegL", (-0.095, 0.0, 0.0), parent=pelvis)
    _limb_box(f"{role}_ThighL", (0.12, 0.12, leg_len * 0.52), (0.0, 0.0, -leg_len * 0.26), pants, leg_l)
    shin_l = _empty(f"{role}_ShinL", (0.0, 0.0, -leg_len * 0.52), parent=leg_l)
    _limb_box(f"{role}_CalfL", (0.10, 0.11, leg_len * 0.48), (0.0, 0.0, -leg_len * 0.24), pants, shin_l)

    leg_r = _empty(f"{role}_LegR", (0.095, 0.0, 0.0), parent=pelvis)
    _limb_box(f"{role}_ThighR", (0.12, 0.12, leg_len * 0.52), (0.0, 0.0, -leg_len * 0.26), pants, leg_r)
    shin_r = _empty(f"{role}_ShinR", (0.0, 0.0, -leg_len * 0.52), parent=leg_r)
    _limb_box(f"{role}_CalfR", (0.10, 0.11, leg_len * 0.48), (0.0, 0.0, -leg_len * 0.24), pants, shin_r)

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
        "base_pelvis_z": leg_len + 0.06,
    }


def _kf_rot(obj: bpy.types.Object, xyz: tuple[float, float, float], frame: int) -> None:
    obj.rotation_euler = xyz
    obj.keyframe_insert(data_path="rotation_euler", frame=frame)


def _kf_loc(obj: bpy.types.Object, xyz: tuple[float, float, float], frame: int) -> None:
    obj.location = xyz
    obj.keyframe_insert(data_path="location", frame=frame)


def apply_character_action(
    rig: dict[str, Any],
    spec: dict[str, Any],
    f_start: int,
    f_end: int,
    fps: int,
) -> None:
    """Apply non-repeating procedural 3D acting keyframes across [f_start, f_end]."""
    action = spec.get("action", "hidden")
    root = rig["root"]
    if action == "hidden":
        _kf_loc(root, (0.0, 0.0, -40.0), f_start)
        _kf_loc(root, (0.0, 0.0, -40.0), f_end)
        return

    start_pos = tuple(float(v) for v in spec.get("start_pos", (0.0, 0.0, 0.0)))
    end_pos = tuple(float(v) for v in spec.get("end_pos", start_pos))
    yaw_deg = float(spec.get("yaw_deg", 0.0))
    yaw_rad = math.radians(yaw_deg)

    _kf_loc(root, start_pos, f_start)
    _kf_loc(root, end_pos, f_end)
    _kf_rot(root, (0.0, 0.0, yaw_rad), f_start)
    _kf_rot(root, (0.0, 0.0, yaw_rad), f_end)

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
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz + 0.03 * abs(c)), f)
            _kf_rot(rig["torso"], (0.05, 0.02 * s, 0.04 * c), f)
            _kf_rot(rig["leg_l"], (amp * s, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (-amp * s, 0.0, 0.0), f)
            _kf_rot(rig["shin_l"], (max(0.0, -0.55 * c), 0.0, 0.0), f)
            _kf_rot(rig["shin_r"], (max(0.0, 0.55 * c), 0.0, 0.0), f)
            _kf_rot(rig["arm_l"], (-0.65 * amp * s, 0.0, 0.0), f)
            _kf_rot(rig["arm_r"], (0.65 * amp * s, 0.0, 0.0), f)
            _kf_rot(rig["forearm_l"], (-0.25, 0.0, 0.0), f)
            _kf_rot(rig["forearm_r"], (-0.25, 0.0, 0.0), f)
            _kf_rot(rig["head"], (0.0, 0.0, 0.14 * math.sin(t * 1.1)), f)

    elif action == "freeze_stop":
        stop_f = f_start + min(14, dur_frames // 3)
        for f in range(f_start, f_end + 1, step):
            if f <= stop_f:
                t = (f - f_start) / float(fps)
                ph = t * 1.1 * 2.0 * math.pi
                s = math.sin(ph)
                _kf_rot(rig["leg_l"], (0.3 * s, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (-0.3 * s, 0.0, 0.0), f)
                _kf_rot(rig["head"], (0.0, 0.0, 0.0), f)
            else:
                trem = 0.02 * math.sin((f - stop_f) * 0.8)
                _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz - 0.02), f)
                _kf_rot(rig["torso"], (0.04, trem, 0.0), f)
                _kf_rot(rig["leg_l"], (0.05, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (-0.08, 0.0, 0.0), f)
                _kf_rot(rig["arm_l"], (-0.15, 0.0, -0.06), f)
                _kf_rot(rig["arm_r"], (-0.15, 0.0, 0.06), f)
                _kf_rot(rig["head"], (-0.05, 0.0, math.radians(18.0)), f)

    elif action == "slam_door_lock":
        mid = f_start + dur_frames // 2
        for f in range(f_start, f_end + 1, step):
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz), f)
            _kf_rot(rig["leg_l"], (0.05, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (-0.06, 0.0, 0.0), f)
            if f < mid:
                p = (f - f_start) / float(max(1, mid - f_start))
                _kf_rot(rig["arm_r"], (-1.2 * p, 0.0, 0.15), f)
                _kf_rot(rig["forearm_r"], (-0.4 * p, 0.0, 0.0), f)
            else:
                p = (f - mid) / float(max(1, f_end - mid))
                _kf_rot(rig["arm_r"], (-0.9 + 0.5 * p, 0.0, 0.08), f)
                _kf_rot(rig["forearm_r"], (-0.6, 0.0, 0.0), f)
            _kf_rot(rig["arm_l"], (-0.2, 0.0, -0.08), f)
            _kf_rot(rig["torso"], (0.08, 0.0, -0.1), f)
            _kf_rot(rig["head"], (0.05, 0.0, 0.08), f)

    elif action == "lean_door_relief":
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            breath = math.sin(t * 2.4)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz - 0.02), f)
            _kf_rot(rig["torso"], (-0.12 + 0.03 * breath, 0.0, 0.0), f)
            _kf_rot(rig["head"], (-0.18 + 0.05 * breath, 0.0, 0.0), f)
            _kf_rot(rig["arm_l"], (0.1, 0.0, -0.05), f)
            _kf_rot(rig["arm_r"], (0.1, 0.0, 0.05), f)
            _kf_rot(rig["leg_l"], (-0.08, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (0.06, 0.0, 0.0), f)

    elif action == "upstairs_emerge":
        walk_end = f_start + min(26, dur_frames // 2)
        for f in range(f_start, f_end + 1, step):
            if f <= walk_end:
                t = (f - f_start) / float(fps)
                s = math.sin(t * 6.0)
                _kf_rot(rig["leg_l"], (0.28 * s, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (-0.28 * s, 0.0, 0.0), f)
                _kf_rot(rig["torso"], (0.06, 0.0, 0.0), f)
            else:
                _kf_rot(rig["leg_l"], (0.0, 0.0, 0.0), f)
                _kf_rot(rig["leg_r"], (0.0, 0.0, 0.0), f)
                _kf_rot(rig["torso"], (0.14, 0.0, 0.0), f)
                _kf_rot(rig["head"], (0.22, 0.0, 0.05 * math.sin((f - walk_end) * 0.1)), f)
            _kf_rot(rig["arm_l"], (-0.25, 0.0, -0.05), f)
            _kf_rot(rig["arm_r"], (-0.25, 0.0, 0.05), f)

    elif action in ("stalk_peek", "loom_behind_reach"):
        for f in range(f_start, f_end + 1, step):
            p = (f - f_start) / float(dur_frames)
            t = (f - f_start) / float(fps)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz), f)
            _kf_rot(rig["leg_l"], (0.04, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (-0.04, 0.0, 0.0), f)
            if action == "stalk_peek":
                _kf_rot(rig["torso"], (0.08, 0.14 * math.sin(p * math.pi), 0.0), f)
                _kf_rot(rig["head"], (0.06, 0.25 * math.sin(t * 1.4), 0.0), f)
                _kf_rot(rig["arm_l"], (-0.1, 0.0, -0.06), f)
                _kf_rot(rig["arm_r"], (-0.1, 0.0, 0.06), f)
            else:
                # Raise elongated right arm slowly behind Minh's shoulder!
                _kf_rot(rig["torso"], (0.14, 0.0, -0.08), f)
                _kf_rot(rig["head"], (0.18, 0.12, 0.0), f)
                _kf_rot(rig["arm_r"], (-1.35 * min(1.0, p * 1.4), 0.0, 0.12), f)
                _kf_rot(rig["forearm_r"], (-0.35, 0.0, 0.0), f)
                _kf_rot(rig["arm_l"], (-0.45 * p, 0.0, -0.1), f)

    else:  # stand_talk / terrified_idle
        for f in range(f_start, f_end + 1, step):
            t = (f - f_start) / float(fps)
            _kf_loc(rig["pelvis"], (0.0, 0.0, base_pz), f)
            _kf_rot(rig["leg_l"], (0.0, 0.0, 0.0), f)
            _kf_rot(rig["leg_r"], (0.0, 0.0, 0.0), f)
            _kf_rot(rig["torso"], (0.03 + 0.03 * math.sin(t * 1.8), 0.02 * math.sin(t * 1.1), 0.0), f)
            _kf_rot(rig["head"], (0.04 * math.sin(t * 3.1), 0.04 * math.sin(t * 1.7), 0.08 * math.sin(t * 0.9)), f)
            _kf_rot(rig["arm_l"], (-0.25 + 0.12 * math.sin(t * 2.5), 0.0, -0.06), f)
            _kf_rot(rig["arm_r"], (-0.32 + 0.16 * math.cos(t * 2.8), 0.0, 0.08), f)
            _kf_rot(rig["forearm_l"], (-0.45, 0.0, 0.0), f)
            _kf_rot(rig["forearm_r"], (-0.55, 0.0, 0.0), f)


def apply_audio_lipsync_and_blinks(
    rig: dict[str, Any],
    line_segments: list[dict[str, Any]],
    total_frames: int,
    fps: int,
) -> None:
    """Animate Jaw opening from real audio RMS values + periodic natural eye blinks."""
    jaw = rig["jaw"]
    # Default closed mouth on frame 1
    jaw.scale = (1.0, 1.0, 0.35)
    jaw.keyframe_insert(data_path="scale", frame=1)

    for seg in line_segments:
        f0 = int(seg["frame_start"])
        curve: list[float] = seg["rms_curve"]
        for i, rms in enumerate(curve):
            f = min(total_frames, max(1, f0 + i))
            open_z = 0.35 + min(1.0, rms) * 1.85
            jaw.scale = (1.0, 1.0, open_z)
            jaw.keyframe_insert(data_path="scale", frame=f)
        end_f = min(total_frames, f0 + len(curve) + 1)
        jaw.scale = (1.0, 1.0, 0.35)
        jaw.keyframe_insert(data_path="scale", frame=end_f)

    # Automatic eye blinks every ~78 frames
    lid_l = rig["lid_l"]
    lid_r = rig["lid_r"]
    blink_interval = max(45, int(fps * 3.2))
    offset = 17 if rig["role"] == "minh" else 39
    for bf in range(offset, total_frames - 4, blink_interval):
        for lid in (lid_l, lid_r):
            lid.scale[2] = 0.005
            lid.keyframe_insert(data_path="scale", index=2, frame=bf)
            lid.scale[2] = 0.052
            lid.keyframe_insert(data_path="scale", index=2, frame=bf + 2)
            lid.scale[2] = 0.005
            lid.keyframe_insert(data_path="scale", index=2, frame=bf + 4)
