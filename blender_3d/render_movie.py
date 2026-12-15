"""Headless Blender 4.2+ 3D Horror Movie Director & Renderer.

Usage (called by run_3d_movie.py):
    blender --background --python render_movie.py -- \
        --timeline build/<slug>/movie_timeline.json \
        --out build/<slug>/frames \
        --engine CYCLES --width 720 --height 1280 --samples 16
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path
from typing import Any

import bpy

THIS_DIR = Path(__file__).resolve().parent
if str(THIS_DIR) not in sys.path:
    sys.path.insert(0, str(THIS_DIR))

from character_rig import (  # noqa: E402
    apply_audio_lipsync_and_blinks,
    apply_character_action,
    build_character_rig,
)
from scene_builder import (  # noqa: E402
    animate_environment_effects,
    build_horror_world,
    set_crimson_twist_keyframes,
    set_door_state_keyframes,
)


def _parse_args() -> argparse.Namespace:
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []
    parser = argparse.ArgumentParser(description="Render 3D horror movie frames in Blender.")
    parser.add_argument("--timeline", required=True, help="Path to movie_timeline.json")
    parser.add_argument("--out", required=True, help="Output frames directory")
    parser.add_argument("--engine", choices=["CYCLES", "EEVEE"], default="CYCLES")
    parser.add_argument("--width", type=int, default=720)
    parser.add_argument("--height", type=int, default=1280)
    parser.add_argument("--samples", type=int, default=16)
    return parser.parse_args(argv)


def _configure_render(engine: str, width: int, height: int, samples: int, fps: int, total_frames: int) -> None:
    scene = bpy.context.scene
    scene.render.resolution_x = width
    scene.render.resolution_y = height
    scene.render.resolution_percentage = 100
    scene.render.fps = fps
    scene.frame_start = 1
    scene.frame_end = total_frames
    scene.render.image_settings.file_format = "JPEG"
    scene.render.image_settings.quality = 92

    if engine == "EEVEE":
        scene.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in {e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items} else "BLENDER_EEVEE"
        return

    scene.render.engine = "CYCLES"
    scene.cycles.samples = samples
    scene.cycles.use_adaptive_sampling = True
    scene.cycles.adaptive_threshold = 0.03
    scene.cycles.use_denoising = True
    scene.cycles.max_bounces = 4
    scene.cycles.diffuse_bounces = 2
    scene.cycles.glossy_bounces = 2
    scene.cycles.transmission_bounces = 2
    scene.cycles.volume_bounces = 0
    scene.cycles.volume_step_rate = 2.0
    scene.cycles.volume_max_steps = 64

    prefs = bpy.context.preferences.addons["cycles"].preferences
    gpu_ready = False
    for backend in ("OPTIX", "CUDA"):
        try:
            prefs.compute_device_type = backend
            prefs.get_devices()
            non_cpu = [d for d in prefs.devices if d.type != "CPU"]
            if non_cpu:
                for d in prefs.devices:
                    d.use = d.type != "CPU"
                scene.cycles.device = "GPU"
                gpu_ready = True
                print(f"[blender] Cycles GPU enabled ({backend}): {[d.name for d in non_cpu]}")
                break
        except Exception:
            continue
    if not gpu_ready:
        scene.cycles.device = "CPU"
        print("[blender] WARNING: No Cycles GPU detected, falling back to CPU.")


def _create_camera() -> tuple[bpy.types.Object, bpy.types.Object]:
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=(0.0, 5.0, 1.4))
    target = bpy.context.active_object
    target.name = "CameraTarget"

    cam_data = bpy.data.cameras.new("MainCamera")
    cam_data.lens = 32.0
    cam_data.clip_start = 0.05
    cam_data.clip_end = 120.0
    cam_obj = bpy.data.objects.new("MainCamera", cam_data)
    bpy.context.collection.objects.link(cam_obj)

    con = cam_obj.constraints.new(type="TRACK_TO")
    con.target = target
    con.track_axis = "TRACK_NEGATIVE_Z"
    con.up_axis = "UP_Y"
    bpy.context.scene.camera = cam_obj
    return cam_obj, target


def _kf_cam(
    cam: bpy.types.Object,
    target: bpy.types.Object,
    cam_pos: tuple[float, float, float],
    tgt_pos: tuple[float, float, float],
    lens: float,
    frame: int,
) -> None:
    cam.location = cam_pos
    cam.keyframe_insert(data_path="location", frame=frame)
    target.location = tgt_pos
    target.keyframe_insert(data_path="location", frame=frame)
    cam.data.lens = lens
    cam.data.keyframe_insert(data_path="lens", frame=frame)


def animate_camera_shot(
    cam: bpy.types.Object,
    target: bpy.types.Object,
    sc: dict[str, Any],
    f_start: int,
    f_end: int,
    fps: int,
) -> None:
    """Apply smooth 3D cinematography per shot with organic handheld breathing."""
    shot = sc.get("camera_shot", "follow_behind")
    actors = sc.get("actor_actions", {})
    minh = actors.get("minh", {})
    m_start = tuple(float(v) for v in minh.get("start_pos", (0.0, 6.0, 0.0)))
    m_end = tuple(float(v) for v in minh.get("end_pos", m_start))

    if shot == "follow_behind":
        _kf_cam(cam, target, (m_start[0] - 0.55, m_start[1] - 2.6, 1.65), (m_start[0], m_start[1] + 2.0, 1.35), 28.0, f_start)
        _kf_cam(cam, target, (m_end[0] - 0.35, m_end[1] - 2.1, 1.55), (m_end[0], m_end[1] + 2.2, 1.38), 32.0, f_end)
    elif shot == "two_shot_hallway":
        _kf_cam(cam, target, (-1.15, 19.6, 1.48), (0.35, 22.0, 1.42), 34.0, f_start)
        _kf_cam(cam, target, (-0.95, 20.1, 1.50), (0.35, 22.1, 1.44), 38.0, f_end)
    elif shot == "closeup_landlady":
        _kf_cam(cam, target, (-0.42, 21.15, 1.46), (0.45, 22.35, 1.48), 52.0, f_start)
        _kf_cam(cam, target, (-0.30, 21.40, 1.47), (0.45, 22.35, 1.49), 58.0, f_end)
    elif shot == "walk_alley_front":
        _kf_cam(cam, target, (0.55, m_start[1] + 2.8, 1.45), (m_start[0], m_start[1], 1.35), 32.0, f_start)
        _kf_cam(cam, target, (0.40, m_end[1] + 2.2, 1.48), (m_end[0], m_end[1], 1.40), 36.0, f_end)
    elif shot == "over_shoulder_stalk":
        _kf_cam(cam, target, (m_start[0] - 0.48, m_start[1] + 0.9, 1.64), (0.2, 5.5, 1.45), 34.0, f_start)
        _kf_cam(cam, target, (m_end[0] - 0.36, m_end[1] + 0.65, 1.60), (0.1, 6.2, 1.50), 44.0, f_end)
    elif shot == "closeup_minh_panic":
        _kf_cam(cam, target, (m_start[0] - 0.55, m_start[1] + 0.95, 1.54), (m_start[0], m_start[1], 1.52), 52.0, f_start)
        _kf_cam(cam, target, (m_end[0] - 0.42, m_end[1] + 0.78, 1.54), (m_end[0], m_end[1], 1.53), 58.0, f_end)
    elif shot == "puddle_low_angle":
        _kf_cam(cam, target, (-0.95, m_start[1] + 2.4, 0.35), (0.0, m_start[1] - 0.6, 1.25), 28.0, f_start)
        _kf_cam(cam, target, (-0.85, m_end[1] + 1.9, 0.42), (0.0, m_end[1] - 0.9, 1.32), 32.0, f_end)
    elif shot == "door_slam_action":
        _kf_cam(cam, target, (-1.10, 20.6, 1.45), (0.15, 18.2, 1.25), 28.0, f_start)
        _kf_cam(cam, target, (-0.75, 19.8, 1.38), (0.35, 18.1, 1.18), 36.0, f_end)
    elif shot == "hallway_relief":
        _kf_cam(cam, target, (0.85, 20.8, 1.42), (0.0, 18.4, 1.42), 38.0, f_start)
        _kf_cam(cam, target, (0.65, 20.3, 1.44), (0.0, 18.4, 1.46), 46.0, f_end)
    elif shot == "staircase_low_to_high":
        _kf_cam(cam, target, (-0.65, 23.2, 1.35), (0.0, 29.8, 3.35), 32.0, f_start)
        _kf_cam(cam, target, (-0.45, 24.4, 1.45), (0.0, 30.0, 3.65), 44.0, f_end)
    elif shot == "closeup_landlady_upstairs":
        _kf_cam(cam, target, (-0.55, 28.1, 3.55), (0.0, 29.8, 3.72), 54.0, f_start)
        _kf_cam(cam, target, (-0.38, 28.4, 3.62), (0.0, 29.8, 3.75), 62.0, f_end)
    elif shot == "twist_orbit_reveal":
        # Dynamic 3D orbit behind Minh revealing Shadow looming directly behind his shoulder!
        _kf_cam(cam, target, (0.85, 22.8, 1.58), (0.0, 21.0, 1.45), 30.0, f_start)
        mid = f_start + (f_end - f_start) // 2
        _kf_cam(cam, target, (-1.15, 21.6, 1.65), (0.08, 20.6, 1.55), 34.0, mid)
        _kf_cam(cam, target, (-1.05, 20.2, 1.52), (0.12, 20.5, 1.68), 38.0, f_end)
    elif shot == "closeup_minh_eyes":
        _kf_cam(cam, target, (-0.45, 22.2, 1.52), (0.0, 21.2, 1.53), 58.0, f_start)
        _kf_cam(cam, target, (-0.35, 21.95, 1.53), (0.0, 21.2, 1.54), 66.0, f_end)
    else:  # outro_pullback
        _kf_cam(cam, target, (0.0, 22.5, 1.45), (0.0, 18.0, 1.35), 30.0, f_start)
        _kf_cam(cam, target, (0.0, 25.4, 1.65), (0.0, 18.0, 1.35), 26.0, f_end)

    # Subtle handheld camera shake on tense/action shots
    if sc.get("camera_shake"):
        amp = float(sc["camera_shake"])
        for f in range(f_start + 2, f_end, 2):
            dt = (f - f_start) / float(fps)
            bpy.context.scene.frame_set(f)
            cam.location[0] += amp * math.sin(dt * 28.0)
            cam.location[2] += amp * 0.7 * math.cos(dt * 23.0)
            cam.keyframe_insert(data_path="location", frame=f)


def main() -> int:
    args = _parse_args()
    timeline = json.loads(Path(args.timeline).read_text(encoding="utf-8"))
    fps = int(timeline["fps"])
    total_frames = int(timeline["total_frames"])

    env_refs = build_horror_world()
    rigs = {
        "minh": build_character_rig("minh"),
        "landlady": build_character_rig("landlady"),
        "shadow": build_character_rig("shadow"),
    }
    cam, cam_target = _create_camera()

    animate_environment_effects(env_refs, total_frames, fps)

    for sc in timeline["scenes"]:
        f0 = int(sc["frame_start"])
        f1 = int(sc["frame_end"])
        set_door_state_keyframes(env_refs, sc.get("door_state", "locked"), f0, f1)
        set_crimson_twist_keyframes(env_refs, bool(sc.get("crimson_twist", False)), f0, f1)

        actor_actions = sc.get("actor_actions", {})
        for role, rig in rigs.items():
            apply_character_action(rig, actor_actions.get(role, {"action": "hidden"}), f0, f1, fps)

        animate_camera_shot(cam, cam_target, sc, f0, f1, fps)

    # Apply real audio-driven lip-sync curves + automatic blinks
    lipsync_map: dict[str, list[dict[str, Any]]] = {"minh": [], "landlady": [], "shadow": []}
    for seg in timeline.get("lipsync_segments", []):
        role = seg.get("rig_role")
        if role in lipsync_map:
            lipsync_map[role].append(seg)
    for role, rig in rigs.items():
        apply_audio_lipsync_and_blinks(rig, lipsync_map[role], total_frames, fps)

    _configure_render(args.engine, args.width, args.height, args.samples, fps, total_frames)

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    scene = bpy.context.scene

    for f in range(1, total_frames + 1):
        frame_path = out_dir / f"{f:05d}.jpg"
        if frame_path.exists() and frame_path.stat().st_size > 2000:
            continue
        scene.frame_set(f)
        scene.render.filepath = str(frame_path)
        bpy.ops.render.render(write_still=True)
        if f % 24 == 0 or f == total_frames:
            print(f"[blender] Rendered frame {f}/{total_frames}", flush=True)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
