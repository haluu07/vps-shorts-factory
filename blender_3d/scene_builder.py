"""Continuous 3D Horror Film Set Builder for Blender 4.2+ (bpy).

World Layout (Y-forward):
  - Foggy Alley      : Y = 0.0  .. 18.0 (wet asphalt, houses, streetlamps)
  - Front Doorway    : Y = 18.0 (real hinged FrontDoorPivot + sliding FrontDoorBolt)
  - Boarding Hallway : Y = 18.0 .. 26.5 (wood floor, dark teal plaster, sconces)
  - Staircase Twist  : Y = 26.5 .. 31.5 (stairs climbing to Z=2.4 landing + UpstairsDoorPivot)
"""

from __future__ import annotations

import math
from typing import Any

import bpy


def clear_scene() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)


def set_bsdf(mat: bpy.types.Material, **kwargs: Any) -> None:
    """Version-safe Principled BSDF setter for Blender 4.0-4.3."""
    if not mat.use_nodes:
        mat.use_nodes = True
    bsdf = next((n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        return
    aliases = {
        "Emission": "Emission Color",
        "Specular": "Specular IOR Level",
    }
    for k, v in kwargs.items():
        key = k if k in bsdf.inputs else aliases.get(k, k)
        if key in bsdf.inputs:
            bsdf.inputs[key].default_value = v


def make_material(name: str, color: tuple[float, float, float, float], roughness: float = 0.6, metallic: float = 0.0, **extra: Any) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    set_bsdf(mat, **{"Base Color": color, "Roughness": roughness, "Metallic": metallic, **extra})
    return mat


def make_wet_asphalt_material() -> bpy.types.Material:
    mat = bpy.data.materials.new(name="WetAsphalt")
    mat.use_nodes = True
    nt = mat.node_tree
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = (0.025, 0.03, 0.038, 1.0)

    tex_coord = nt.nodes.new("ShaderNodeTexCoord")
    noise = nt.nodes.new("ShaderNodeTexNoise")
    noise.inputs["Scale"].default_value = 3.5
    noise.inputs["Detail"].default_value = 6.0

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.42
    ramp.color_ramp.elements[0].color = (0.06, 0.06, 0.06, 1.0)  # glossy puddle
    ramp.color_ramp.elements[1].position = 0.62
    ramp.color_ramp.elements[1].color = (0.58, 0.58, 0.58, 1.0)  # damp stone

    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = 0.08

    nt.links.new(tex_coord.outputs["Object"], noise.inputs["Vector"])
    nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Roughness"])
    nt.links.new(noise.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    return mat


def _add_box(
    name: str,
    size: tuple[float, float, float],
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    parent: bpy.types.Object | None = None,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def _add_cyl(
    name: str,
    radius: float,
    depth: float,
    loc: tuple[float, float, float],
    mat: bpy.types.Material,
    rot: tuple[float, float, float] = (0.0, 0.0, 0.0),
    parent: bpy.types.Object | None = None,
) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(mat)
    if parent is not None:
        obj.parent = parent
    return obj


def _add_empty(name: str, loc: tuple[float, float, float], parent: bpy.types.Object | None = None) -> bpy.types.Object:
    bpy.ops.object.empty_add(type="PLAIN_AXES", location=loc)
    emp = bpy.context.active_object
    emp.name = name
    emp.rotation_mode = "XYZ"
    if parent is not None:
        emp.parent = parent
    return emp


def _add_point_light(
    name: str,
    loc: tuple[float, float, float],
    color: tuple[float, float, float],
    energy: float,
    radius: float = 0.25,
    parent: bpy.types.Object | None = None,
) -> bpy.types.Object:
    ldata = bpy.data.lights.new(name=name, type="POINT")
    ldata.color = color
    ldata.energy = energy
    ldata.shadow_soft_size = radius
    lobj = bpy.data.objects.new(name=name, object_data=ldata)
    lobj.location = loc
    bpy.context.collection.objects.link(lobj)
    if parent is not None:
        lobj.parent = parent
    return lobj


def setup_night_world() -> None:
    world = bpy.data.worlds.new("HorrorNightWorld")
    bpy.context.scene.world = world
    world.use_nodes = True
    nt = world.node_tree
    nt.nodes.clear()

    out = nt.nodes.new("ShaderNodeOutputWorld")
    bg = nt.nodes.new("ShaderNodeBackground")
    bg.inputs["Color"].default_value = (0.010, 0.022, 0.036, 1.0)
    bg.inputs["Strength"].default_value = 0.55

    vol = nt.nodes.new("ShaderNodeVolumeScatter")
    vol.inputs["Color"].default_value = (0.35, 0.55, 0.68, 1.0)
    vol.inputs["Density"].default_value = 0.011
    vol.inputs["Anisotropy"].default_value = 0.45

    nt.links.new(bg.outputs["Background"], out.inputs["Surface"])
    nt.links.new(vol.outputs["Volume"], out.inputs["Volume"])

    # Cold moonlight directional sun
    sun_data = bpy.data.lights.new("MoonLight", type="SUN")
    sun_data.color = (0.55, 0.72, 1.0)
    sun_data.energy = 0.9
    sun_data.angle = math.radians(4.0)
    sun = bpy.data.objects.new("MoonLight", object_data=sun_data)
    sun.rotation_euler = (math.radians(52.0), math.radians(-18.0), math.radians(28.0))
    bpy.context.collection.objects.link(sun)


def build_horror_world() -> dict[str, Any]:
    """Construct the connected 3-location 3D film set and return control refs."""
    clear_scene()
    setup_night_world()

    mats = {
        "asphalt": make_wet_asphalt_material(),
        "sidewalk": make_material("Sidewalk", (0.08, 0.085, 0.095, 1.0), roughness=0.78),
        "dark_wood": make_material("DarkWood", (0.09, 0.055, 0.035, 1.0), roughness=0.62),
        "plank_floor": make_material("PlankFloor", (0.11, 0.068, 0.040, 1.0), roughness=0.35),
        "teal_wall": make_material("TealPlaster", (0.045, 0.085, 0.095, 1.0), roughness=0.82),
        "house_ext": make_material("HouseExt", (0.055, 0.06, 0.072, 1.0), roughness=0.85),
        "roof": make_material("Roof", (0.035, 0.035, 0.042, 1.0), roughness=0.8),
        "iron": make_material("DarkIron", (0.06, 0.065, 0.075, 1.0), roughness=0.4, metallic=0.85),
        "brass": make_material("Brass", (0.55, 0.40, 0.16, 1.0), roughness=0.3, metallic=0.9),
        "amber_glow": make_material(
            "AmberGlow",
            (1.0, 0.72, 0.30, 1.0),
            roughness=0.2,
            **{"Emission Color": (1.0, 0.65, 0.25, 1.0), "Emission Strength": 12.0},
        ),
        "frosted_glass": make_material("FrostedGlass", (0.28, 0.38, 0.45, 1.0), roughness=0.25),
        "dark_win": make_material("DarkWindow", (0.02, 0.03, 0.045, 1.0), roughness=0.1),
    }

    # --- 1. FOGGY ALLEY (Y = -4 .. 18) ---
    _add_box("Road", (5.4, 24.0, 0.2), (0.0, 7.0, -0.1), mats["asphalt"])
    _add_box("SidewalkL", (2.4, 24.0, 0.28), (-3.9, 7.0, 0.04), mats["sidewalk"])
    _add_box("SidewalkR", (2.4, 24.0, 0.28), (3.9, 7.0, 0.04), mats["sidewalk"])

    # Side houses along alley
    for idx, y_pos in enumerate((2.5, 9.0, 14.8)):
        for side_idx, x_sign in enumerate((-1.0, 1.0)):
            hx = x_sign * 7.0
            _add_box(f"AlleyHouse_{idx}_{side_idx}", (4.5, 5.2, 4.6), (hx, y_pos, 2.3), mats["house_ext"])
            _add_box(f"AlleyRoof_{idx}_{side_idx}", (5.0, 5.6, 0.4), (hx, y_pos, 4.75), mats["roof"])
            # Fence segments
            _add_box(f"Fence_{idx}_{side_idx}", (0.12, 4.8, 1.15), (x_sign * 4.9, y_pos, 0.65), mats["dark_wood"])

    # Vintage streetlamps with flickering amber lights
    lamp_lights: list[bpy.types.Object] = []
    lamp_coords = [(-2.9, 3.0), (2.9, 7.5), (-2.9, 12.2), (2.9, 16.2)]
    for i, (lx, ly) in enumerate(lamp_coords):
        _add_cyl(f"LampPole_{i}", 0.08, 3.6, (lx, ly, 1.8), mats["iron"])
        _add_box(f"LampHead_{i}", (0.36, 0.36, 0.46), (lx, ly, 3.72), mats["amber_glow"])
        _add_box(f"LampCap_{i}", (0.46, 0.46, 0.08), (lx, ly, 3.98), mats["iron"])
        pt = _add_point_light(f"LampLight_{i}", (lx, ly, 3.42), (1.0, 0.68, 0.30), energy=150.0, radius=0.35)
        lamp_lights.append(pt)

    # --- 2. BOARDING HOUSE FACADE & DOORWAY (Y = 18.0) ---
    # Left wall, right wall, top transom around doorway (X in [-0.6, 0.6], Z in [0..2.25])
    _add_box("FacadeL", (3.4, 0.3, 4.8), (-2.3, 18.0, 2.4), mats["house_ext"])
    _add_box("FacadeR", (3.4, 0.3, 4.8), (2.3, 18.0, 2.4), mats["house_ext"])
    _add_box("FacadeTop", (1.2, 0.3, 2.55), (0.0, 18.0, 3.525), mats["house_ext"])
    _add_box("PorchStep", (3.2, 1.4, 0.22), (0.0, 17.3, 0.02), mats["sidewalk"])

    # Real Hinged Front Door at (-0.6, 18.0, 0.0)
    front_door_pivot = _add_empty("FrontDoorPivot", (-0.6, 18.0, 0.0))
    _add_box("FrontDoorSlab", (1.18, 0.08, 2.22), (0.6, 0.0, 1.11), mats["dark_wood"], parent=front_door_pivot)
    _add_box("FrontDoorGlass", (0.78, 0.095, 0.65), (0.6, 0.0, 1.62), mats["frosted_glass"], parent=front_door_pivot)
    _add_box("FrontDoorKnob", (0.08, 0.14, 0.08), (1.06, 0.0, 1.02), mats["brass"], parent=front_door_pivot)

    # Sliding Iron Bolt on inside of Front Door
    front_door_bolt = _add_box("FrontDoorBolt", (0.28, 0.05, 0.06), (0.98, 0.06, 1.15), mats["iron"], parent=front_door_pivot)

    # --- 3. BOARDING HALLWAY (Y = 18.0 .. 26.5) ---
    _add_box("HallFloor", (3.8, 13.6, 0.2), (0.0, 24.8, -0.08), mats["plank_floor"])
    _add_box("HallCeiling", (3.8, 13.6, 0.2), (0.0, 24.8, 3.45), mats["dark_wood"])
    _add_box("HallWallL", (0.2, 13.6, 3.6), (-1.85, 24.8, 1.75), mats["teal_wall"])
    _add_box("HallWallR", (0.2, 13.6, 3.6), (1.85, 24.8, 1.75), mats["teal_wall"])
    _add_box("HallBackWall", (3.8, 0.25, 4.6), (0.0, 31.6, 2.3), mats["teal_wall"])

    # Wainscoting trim
    _add_box("WainscotL", (0.24, 8.6, 1.05), (-1.82, 22.3, 0.55), mats["dark_wood"])
    _add_box("WainscotR", (0.24, 8.6, 1.05), (1.82, 22.3, 0.55), mats["dark_wood"])

    # Warm Hallway Wall Sconces
    sconce_lights: list[bpy.types.Object] = []
    for i, (sx, sy) in enumerate(((-1.68, 20.6), (1.68, 24.4))):
        _add_box(f"Sconce_{i}", (0.14, 0.18, 0.28), (sx, sy, 1.95), mats["amber_glow"])
        sl = _add_point_light(f"SconceLight_{i}", (sx * 0.85, sy, 1.95), (1.0, 0.66, 0.28), energy=75.0, radius=0.25)
        sconce_lights.append(sl)

    # --- 4. STAIRCASE & UPSTAIRS TWIST LANDING (Y = 26.5 .. 31.5) ---
    num_steps = 10
    for s in range(num_steps):
        sy = 26.5 + s * 0.34
        sz = (s + 1) * 0.24
        _add_box(f"StairStep_{s}", (2.2, 0.36, 0.24), (0.0, sy, sz - 0.12), mats["dark_wood"])

    # Upper landing at Z = 2.4, Y = 29.8 .. 31.6
    _add_box("UpperLanding", (3.8, 2.0, 0.22), (0.0, 30.7, 2.29), mats["plank_floor"])
    _add_box("HandrailPost", (0.1, 0.1, 1.0), (-1.05, 29.8, 2.8), mats["dark_wood"])
    _add_box("HandrailBar", (0.08, 3.6, 0.08), (-1.05, 28.2, 1.9), mats["dark_wood"], rot=(math.radians(-35.0), 0.0, 0.0))

    # Upstairs Door (creaks open for Mrs Lan)
    upstairs_door_pivot = _add_empty("UpstairsDoorPivot", (-0.55, 31.42, 2.4))
    _add_box("UpstairsDoorSlab", (1.1, 0.08, 2.1), (0.55, 0.0, 1.05), mats["dark_wood"], parent=upstairs_door_pivot)

    # Dim warm upstairs landing bulb
    _add_point_light("UpperLandingLight", (0.0, 30.4, 3.7), (1.0, 0.62, 0.25), energy=55.0, radius=0.3)

    # Crimson horror twist light (initially energy 0, flares up during twist!)
    twist_crimson = _add_point_light("TwistCrimsonLight", (-0.6, 20.4, 2.1), (1.0, 0.08, 0.08), energy=0.0, radius=0.3)

    return {
        "front_door_pivot": front_door_pivot,
        "front_door_bolt": front_door_bolt,
        "upstairs_door_pivot": upstairs_door_pivot,
        "lamp_lights": lamp_lights,
        "sconce_lights": sconce_lights,
        "twist_crimson": twist_crimson,
    }


def animate_environment_effects(env_refs: dict[str, Any], total_frames: int, fps: int) -> None:
    """Add subtle organic streetlamp flicker across the movie."""
    for idx, lamp in enumerate(env_refs["lamp_lights"]):
        ldata = lamp.data
        base = 150.0
        for f in range(1, total_frames + 1, max(3, fps // 6)):
            flicker = 1.0 + 0.14 * math.sin(f * 0.45 + idx * 1.7) + 0.07 * math.sin(f * 1.3 + idx)
            ldata.energy = base * flicker
            ldata.keyframe_insert(data_path="energy", frame=f)


def set_door_state_keyframes(
    env_refs: dict[str, Any],
    door_state: str,
    f_start: int,
    f_end: int,
) -> None:
    """Animate FrontDoorPivot, FrontDoorBolt, and UpstairsDoorPivot according to scene action."""
    front_door = env_refs["front_door_pivot"]
    bolt = env_refs["front_door_bolt"]
    up_door = env_refs["upstairs_door_pivot"]

    if door_state == "open_alley":
        front_door.rotation_euler[2] = math.radians(72.0)
        front_door.keyframe_insert(data_path="rotation_euler", index=2, frame=f_start)
        bolt.location[0] = 0.85
        bolt.keyframe_insert(data_path="location", index=0, frame=f_start)
        up_door.rotation_euler[2] = 0.0
        up_door.keyframe_insert(data_path="rotation_euler", index=2, frame=f_start)
    elif door_state == "slam_and_lock":
        mid = f_start + max(8, int((f_end - f_start) * 0.35))
        lock_f = mid + 8
        front_door.rotation_euler[2] = math.radians(65.0)
        front_door.keyframe_insert(data_path="rotation_euler", index=2, frame=f_start)
        front_door.rotation_euler[2] = 0.0
        front_door.keyframe_insert(data_path="rotation_euler", index=2, frame=mid)
        bolt.location[0] = 0.85
        bolt.keyframe_insert(data_path="location", index=0, frame=mid)
        bolt.location[0] = 1.10
        bolt.keyframe_insert(data_path="location", index=0, frame=min(f_end, lock_f))
    elif door_state == "locked":
        front_door.rotation_euler[2] = 0.0
        front_door.keyframe_insert(data_path="rotation_euler", index=2, frame=f_start)
        bolt.location[0] = 1.10
        bolt.keyframe_insert(data_path="location", index=0, frame=f_start)
    elif door_state == "upstairs_creak_open":
        front_door.rotation_euler[2] = 0.0
        front_door.keyframe_insert(data_path="rotation_euler", index=2, frame=f_start)
        up_door.rotation_euler[2] = 0.0
        up_door.keyframe_insert(data_path="rotation_euler", index=2, frame=f_start)
        up_door.rotation_euler[2] = math.radians(-62.0)
        up_door.keyframe_insert(data_path="rotation_euler", index=2, frame=min(f_end, f_start + 24))
    elif door_state == "ajar_outro":
        front_door.rotation_euler[2] = math.radians(36.0)
        front_door.keyframe_insert(data_path="rotation_euler", index=2, frame=f_start)
        for sl in env_refs["sconce_lights"]:
            sl.data.energy = 75.0
            sl.data.keyframe_insert(data_path="energy", frame=f_start)
            sl.data.energy = 10.0
            sl.data.keyframe_insert(data_path="energy", frame=f_end)


def set_crimson_twist_keyframes(env_refs: dict[str, Any], active: bool, f_start: int, f_end: int) -> None:
    cr = env_refs["twist_crimson"]
    if active:
        cr.data.energy = 0.0
        cr.data.keyframe_insert(data_path="energy", frame=max(1, f_start))
        cr.data.energy = 190.0
        cr.data.keyframe_insert(data_path="energy", frame=min(f_end, f_start + 8))
        cr.data.energy = 140.0
        cr.data.keyframe_insert(data_path="energy", frame=f_end)
    else:
        cr.data.energy = 0.0
        cr.data.keyframe_insert(data_path="energy", frame=f_start)
