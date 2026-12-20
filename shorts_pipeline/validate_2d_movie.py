"""Hard QA Linter & Continuity Gate for 2D Horror Movie Scripts and TTS Audio.

Catches spatial grounding bugs (standing on doors/desks, character overlaps),
voice-to-visual mismatches (outdoor knocking shown indoors, soaked copy without wet FX),
narrative opening gaps, repetitive adjacent shots, and TTS volume imbalance before rendering.
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

import numpy as np

from sound_design import SAMPLE_RATE, decode_audio_to_stereo_f32
from continuity_rules import audit_continuity, audit_story_structure

CHIBI_FOOT_Y = 302.0
VALID_SFX = {
    "none",
    "midnight_chime",
    "bell",
    "knock_2",
    "knock_3",
    "knock_2_silence",
    "heartbeat",
    "stinger",
    "creak",
    "shovel_dig",
    "crickets_night",
    "thunder_distant",
    "thunder_crack",
    "radio_burst",
    "glass_shatter",
    # Season 2 rich horror foley & ambience SFX
    "object_drop",
    "metal_drop",
    "radio_static",
    "door_slam",
    "knock_glass",
    "footsteps_wet",
    "footsteps_run",
    "zombie_groan",
    "school_bell_eerie",
    "ritual_drum",
    "camera_glitch",
    "whisper_eerie",
    "heartbeat_fast",
    "scream_distant",
    "phone_vibrate",
    "phone_ring_eerie",
}
INTERIOR_ENVS = {
    "window_peek_inside",
    "guard_post_door_porch",
    "door_opening_entry",
    "guard_post_interior",
    "guard_post_desk",
    "guard_post_bedroom_door",
    "guard_post_clock_wall",
    "guard_post_floor_dry",
    "guard_post_storm_breach",
    "station_ticket_hall",
    "train_carriage_interior",
    "train_vestibule_door",
    "train_ghost_carriage",
    "interior_beam",
    "boarding_hallway",
    "night_bedroom",
    "weigh_booth_window", "weigh_booth_entry", "weigh_control_console", "weigh_truck_cargo",
    "laundry_glass_front", "laundry_door_entry", "laundry_washer_row", "laundry_folding_counter", "laundry_back_boiler",
    "b4_ramp_entrance", "b4_guard_booth_window", "b4_barrier_gate", "b4_pillar_corridor", "b4_elevator_lobby", "b4_phantom_level_b5",
    "coldroom_viewport", "coldroom_heavy_door", "coldroom_aisle_shelves", "coldroom_packing_desk", "coldroom_deep_freezer",
    "pool_office_window", "pool_locker_door", "pool_lane_six", "pool_pump_console", "pool_deep_drain",
    "cinema_projection_glass", "cinema_auditorium_door", "cinema_red_seats", "cinema_projector_room", "cinema_cursed_screen",
    "workshop_glass_partition", "workshop_roller_door", "workshop_mannequin_floor", "workshop_sculpt_table", "workshop_storage_attic",
    "lighthouse_porthole_view", "lighthouse_iron_hatch", "lighthouse_lantern_room", "lighthouse_spiral_desk", "lighthouse_sea_cave",
    "barber_shop_window", "barber_glass_door", "barber_mirror_chairs", "barber_counter_drawer", "barber_dark_backroom",
    "ferry_wheelhouse_window", "ferry_cabin_door", "ferry_engine_desk", "ferry_lower_hull",
    # Season 2 interior environments (42 interior/door/window across 6 diverse worlds)
    "zmb_lobby_window", "zmb_stairwell_door", "zmb_flooded_stairs", "zmb_dark_corridor", "zmb_apt_livingroom", "zmb_pharmacy_room", "zmb_radio_booth",
    "sch_guard_window", "sch_classroom_door", "sch_classroom_12a3", "sch_empty_hallway", "sch_biology_lab", "sch_old_library", "sch_restroom_mirror", "sch_bell_tower",
    "flk_ancestral_window", "flk_wooden_door", "flk_altar_hall", "flk_mud_kitchen", "flk_abandoned_shrine",
    "mim_living_window", "mim_cabin_door", "mim_fireplace_hall", "mim_dark_kitchen", "mim_upper_hallway", "mim_bedroom_mirror", "mim_cellar_trap",
    "anl_parlor_window", "anl_foyer_door", "anl_grand_staircase", "anl_draped_salon", "anl_portrait_hall", "anl_vhs_archive", "anl_doll_attic", "anl_wine_cellar",
    "cav_crystal_window", "cav_mouth_arch", "cav_narrow_tunnel", "cav_glowing_lake", "cav_ancient_tombs", "cav_collapsed_shaft",
}
THEME_ALLOWED_ENVS: dict[str, set[str]] = {
    "watchtower": {
        "intro_title_card",
        "misty_pine_pass",
        "exterior_porch_rain",
        "window_peek_inside",
        "guard_post_door_porch",
        "door_opening_entry",
        "guard_post_interior",
        "guard_post_desk",
        "guard_post_bedroom_door",
        "guard_post_clock_wall",
        "guard_post_floor_dry",
        "guard_post_storm_breach",
        "mountain_ravine_storm",
        "dawn_memorial_pass",
    },
    "railway": {
        "intro_title_card",
        "station_ticket_hall",
        "rainy_station_platform",
        "train_carriage_interior",
        "train_vestibule_door",
        "train_ghost_carriage",
        "railway_cliff_storm",
        "dawn_coastal_station",
    },
    "weigh_station": {
        "intro_title_card",
        "weigh_highway_night",
        "weigh_scale_pad",
        "weigh_booth_window",
        "weigh_booth_entry",
        "weigh_control_console",
        "weigh_truck_cargo",
        "weigh_dawn_highway",
    },
    "laundromat_24h": {
        "intro_title_card",
        "laundry_rainy_street",
        "laundry_glass_front",
        "laundry_door_entry",
        "laundry_washer_row",
        "laundry_folding_counter",
        "laundry_back_boiler",
        "laundry_dawn_street",
    },
    "basement_b4": {
        "intro_title_card",
        "b4_ramp_entrance",
        "b4_guard_booth_window",
        "b4_barrier_gate",
        "b4_pillar_corridor",
        "b4_elevator_lobby",
        "b4_phantom_level_b5",
        "b4_dawn_courtyard",
    },
    "cold_flower_vault": {
        "intro_title_card",
        "flower_market_rain",
        "coldroom_viewport",
        "coldroom_heavy_door",
        "coldroom_aisle_shelves",
        "coldroom_packing_desk",
        "coldroom_deep_freezer",
        "flower_market_dawn",
    },
    "night_swimming_pool": {
        "intro_title_card",
        "pool_rainy_entrance",
        "pool_office_window",
        "pool_locker_door",
        "pool_lane_six",
        "pool_pump_console",
        "pool_deep_drain",
        "pool_dawn_deck",
    },
    "midnight_cinema": {
        "intro_title_card",
        "cinema_rainy_marquee",
        "cinema_projection_glass",
        "cinema_auditorium_door",
        "cinema_red_seats",
        "cinema_projector_room",
        "cinema_cursed_screen",
        "cinema_dawn_lobby",
    },
    "mannequin_workshop": {
        "intro_title_card",
        "workshop_alley_rain",
        "workshop_glass_partition",
        "workshop_roller_door",
        "workshop_mannequin_floor",
        "workshop_sculpt_table",
        "workshop_storage_attic",
        "workshop_dawn_yard",
    },
    "black_rock_lighthouse": {
        "intro_title_card",
        "lighthouse_cliff_sea",
        "lighthouse_porthole_view",
        "lighthouse_iron_hatch",
        "lighthouse_lantern_room",
        "lighthouse_spiral_desk",
        "lighthouse_sea_cave",
        "lighthouse_dawn_ocean",
    },
    "midnight_barbershop": {
        "intro_title_card",
        "barber_foggy_alley",
        "barber_shop_window",
        "barber_glass_door",
        "barber_mirror_chairs",
        "barber_counter_drawer",
        "barber_dark_backroom",
        "barber_dawn_alley",
    },
    "foggy_river_ferry": {
        "intro_title_card",
        "ferry_muddy_pier",
        "ferry_wheelhouse_window",
        "ferry_cabin_door",
        "ferry_open_deck",
        "ferry_engine_desk",
        "ferry_lower_hull",
        "ferry_dawn_riverbank",
    },
    # Season 2: 6 radically different non-rule horror sub-genres (10 unique envs each = 60 envs)
    "zombie_lockdown": {
        "intro_title_card",
        "zmb_quarantine_street",
        "zmb_lobby_window",
        "zmb_stairwell_door",
        "zmb_flooded_stairs",
        "zmb_dark_corridor",
        "zmb_apt_livingroom",
        "zmb_pharmacy_room",
        "zmb_radio_booth",
        "zmb_rooftop_storm",
        "zmb_dawn_evac_road",
    },
    "school_horror": {
        "intro_title_card",
        "sch_rainy_gate",
        "sch_guard_window",
        "sch_classroom_door",
        "sch_classroom_12a3",
        "sch_empty_hallway",
        "sch_biology_lab",
        "sch_old_library",
        "sch_restroom_mirror",
        "sch_bell_tower",
        "sch_dawn_courtyard",
    },
    "village_folklore": {
        "intro_title_card",
        "flk_village_gate",
        "flk_ancestral_window",
        "flk_wooden_door",
        "flk_altar_hall",
        "flk_mud_kitchen",
        "flk_stone_well",
        "flk_communal_yard",
        "flk_bamboo_dike",
        "flk_abandoned_shrine",
        "flk_dawn_paddy",
    },
    "mimic_cabin": {
        "intro_title_card",
        "mim_storm_trail",
        "mim_living_window",
        "mim_cabin_door",
        "mim_fireplace_hall",
        "mim_dark_kitchen",
        "mim_upper_hallway",
        "mim_bedroom_mirror",
        "mim_cellar_trap",
        "mim_woodshed_storm",
        "mim_dawn_hilltop",
    },
    "analog_livestream": {
        "intro_title_card",
        "anl_mansion_gate",
        "anl_parlor_window",
        "anl_foyer_door",
        "anl_grand_staircase",
        "anl_draped_salon",
        "anl_portrait_hall",
        "anl_vhs_archive",
        "anl_doll_attic",
        "anl_wine_cellar",
        "anl_dawn_garden",
    },
    "cave_cryptid": {
        "intro_title_card",
        "cav_misty_jungle",
        "cav_camp_tent",
        "cav_mouth_arch",
        "cav_crystal_window",
        "cav_narrow_tunnel",
        "cav_glowing_lake",
        "cav_ancient_tombs",
        "cav_collapsed_shaft",
        "cav_cliff_slide",
        "cav_dawn_exit",
    },
}
DISALLOWED_VOICES = {"Quang Sơn", "Ngọc Trân"}
DOOR_ENVS = {
    "weigh_booth_entry",
    "laundry_door_entry",
    "b4_barrier_gate",
    "coldroom_heavy_door",
    "pool_locker_door",
    "cinema_auditorium_door",
    "workshop_roller_door",
    "lighthouse_iron_hatch",
    "barber_glass_door",
    "ferry_cabin_door",
    # Season 2 door/arch transition environments
    "zmb_stairwell_door",
    "sch_classroom_door",
    "flk_wooden_door",
    "mim_cabin_door",
    "anl_foyer_door",
    "cav_mouth_arch",
}
WINDOW_FEET_FLOAT_RE = re.compile(r"(đứng lơ lửng|mũi dép|mũi giày|gót chân|đế giày)", re.IGNORECASE)
LOCKED_DOOR_CONTRADICT_RE = re.compile(
    r"(bên kia khe cửa|cào sột soạt.*cửa|đòi mở khóa|khóa kín mít|đóng kín bít|sập mạnh đóng kín)",
    re.IGNORECASE,
)
HORROR_BEAT_RE = re.compile(r"(kinh hoàng|tia chớp|sấm nổ|bật tung|đập cửa)", re.IGNORECASE)
LIGHTNING_RE = re.compile(r"\b(tia chớp|sét đánh|chớp xanh|chớp lóe|sấm nổ)\b", re.IGNORECASE)
OUTDOOR_KNOCK_RE = re.compile(
    r"(ngoài hiên|ngoài bậc thềm|đập cửa ngoài|gõ cửa ngoài|ngoài trời mưa|ngoài sân ga)",
    re.IGNORECASE,
)
SOAKED_RE = re.compile(r"(ướt sũng|nhỏ nước|ướt đẫm)", re.IGNORECASE)
RAILWAY_LEAK_TEXT_RE = re.compile(r"\b(sàn gỗ|nhà gỗ|trạm gác)\b", re.IGNORECASE)
VALID_DELIVERIES = {
    "hook_dramatic",
    "storyteller",
    "conversational",
    "stern",
    "urgent",
    "whisper_eerie",
    "ghost",
    "radio_static",
}


def _extract_js_set(js_path: Path, const_name: str) -> set[str]:
    text = js_path.read_text(encoding="utf-8")
    marker = f"export const {const_name} = new Set(["
    if marker not in text:
        return set()
    block = text.split(marker, 1)[1].split("]);", 1)[0]
    return set(re.findall(r'"([a-z0-9_]+)"', block))


def _load_valid_catalog() -> dict[str, set[str]]:
    repo_root = Path(__file__).resolve().parent.parent
    scenes_js = repo_root / "cutout_2d" / "scenes_2d.mjs"
    char_js = repo_root / "cutout_2d" / "character_2d.mjs"
    return {
        "environments": _extract_js_set(scenes_js, "VALID_ENVIRONMENTS"),
        "hair_styles": _extract_js_set(char_js, "VALID_HAIR_STYLES"),
        "outfit_styles": _extract_js_set(char_js, "VALID_OUTFIT_STYLES"),
        "props": _extract_js_set(char_js, "VALID_PROPS"),
        "expressions": _extract_js_set(char_js, "VALID_EXPRESSIONS"),
        "sfx": VALID_SFX,
    }


def _env_foot_y(env: str, H: float) -> float:
    if env == "guard_post_floor_dry":
        return H * 0.875
    if env in ("mountain_ravine_storm", "intro_title_card", "guard_post_desk"):
        return H * 0.86
    return H * 0.855


def _resolve_actor_x_and_foot(
    a: dict[str, Any],
    stand_idx: int,
    stand_count: int,
    shot: str,
    env: str,
    characters: dict[str, Any],
    W: float = 1920.0,
    H: float = 1080.0,
    frac: float = 0.5,
) -> tuple[float, float]:
    """Mirror cutout_2d/render_2d_movie.mjs placement math for spatial bounds checks."""
    char_def = characters.get(a.get("char_id", ""), {})
    char_scale = float(char_def.get("scale", 1.0))

    x = W * 0.5
    scale = 1.0
    if shot == "wide_establishing":
        x = W * (0.34 if stand_count == 1 else (0.28 if stand_idx == 0 else 0.68))
        scale = 0.72
    elif shot == "medium_left":
        x = W * (0.38 if stand_count == 1 else (0.34 if stand_idx == 0 else 0.68))
        scale = 0.96
    elif shot == "medium_right":
        x = W * (0.62 if stand_count == 1 else (0.66 if stand_idx == 0 else 0.32))
        scale = 0.96
    elif shot == "closeup_center":
        x = W * 0.5 + (W * 0.28 if stand_count > 1 and stand_idx > 0 else 0.0)
        scale = 1.44
    elif shot in ("two_shot_dialogue", "over_shoulder"):
        if stand_count >= 2:
            x = W * (0.30 if stand_idx == 0 else 0.70)
            scale = 1.24 if (shot == "over_shoulder" and stand_idx == 0) else 1.02
        else:
            x = W * 0.5
            scale = 1.04
    elif shot in ("slow_push_in", "shake_horror"):
        x = W * (0.5 if stand_count == 1 else (0.35 if stand_idx == 0 else 0.65))
        scale = 1.14 if shot == "shake_horror" else 1.04

    if "x_start_pct" in a and "x_end_pct" in a:
        x = W * (float(a["x_start_pct"]) + (float(a["x_end_pct"]) - float(a["x_start_pct"])) * frac)
    elif "x_pct" in a:
        x = W * float(a["x_pct"])

    if "scale" in a:
        scale = float(a["scale"])
    total_scale = scale * char_scale

    if "y_pct" in a:
        y = H * float(a["y_pct"])
        foot_y = y + CHIBI_FOOT_Y * total_scale
    elif shot == "closeup_center" or env == "guard_post_desk":
        foot_y = _env_foot_y(env, H)
    else:
        default_foot = _env_foot_y(env, H)
        if "foot_y_pct" in a:
            foot_y = H * float(a["foot_y_pct"])
        elif shot == "wide_establishing":
            foot_y = min(default_foot, H * 0.82)
        else:
            foot_y = default_foot
    return x, foot_y


def _scene_state_sig(sc: dict[str, Any]) -> tuple[Any, ...]:
    actors_ids = tuple(a.get("char_id") for a in (sc.get("actors") or []))
    return (
        sc.get("environment"),
        sc.get("camera_shot"),
        sc.get("door_open"),
        bool(sc.get("clock_revealed")),
        bool(sc.get("clue_revealed")),
        bool(sc.get("radio_static_fx")),
        bool(sc.get("radio_battery_out")),
        bool(sc.get("crimson_twist")),
        bool(sc.get("bulb_broken")),
        bool(sc.get("lightning")),
        actors_ids,
    )


def validate_movie_script(cfg: dict[str, Any], strict: bool = True) -> tuple[list[str], list[str]]:
    """Return (errors, warnings) enforcing schema, narrative opening, continuity & spatial grounding."""
    errors: list[str] = []
    warnings: list[str] = []
    catalog = _load_valid_catalog()

    cast = cfg.get("cast") or {}
    characters = cfg.get("characters") or {}
    scenes = cfg.get("scenes") or []
    tempo = float(cfg.get("tts_tempo", 1.0))
    story_theme = (cfg.get("story_theme") or "").strip().lower()
    if not story_theme:
        title_l = str(cfg.get("title") or "").lower()
        if "tàu" in title_l or "ga " in title_l:
            story_theme = "railway"
        elif "trạm gác" in title_l or "đèo sương" in title_l:
            story_theme = "watchtower"
    if story_theme and story_theme not in THEME_ALLOWED_ENVS:
        warnings.append(f"Unknown story_theme '{story_theme}' (supported: {sorted(THEME_ALLOWED_ENVS)}).")
    allowed_theme_envs = THEME_ALLOWED_ENVS.get(story_theme)

    if not scenes:
        return ["Script has zero scenes."], warnings

    # 1. Character DNA checks
    for cid, cdef in characters.items():
        hs = cdef.get("hair_style", "spiky_wind")
        os_ = cdef.get("outfit_style", "ranger_jacket")
        prop = cdef.get("prop")
        if catalog["hair_styles"] and hs not in catalog["hair_styles"]:
            errors.append(f"Character '{cid}': invalid hair_style '{hs}'.")
        if catalog["outfit_styles"] and os_ not in catalog["outfit_styles"]:
            errors.append(f"Character '{cid}': invalid outfit_style '{os_}'.")
        if prop is not None and catalog["props"] and prop not in catalog["props"]:
            errors.append(f"Character '{cid}': invalid prop '{prop}'.")

    for spk, sdef in cast.items():
        cid = sdef.get("char_id")
        if cid and cid not in characters:
            errors.append(f"Cast '{spk}': references missing character '{cid}'.")
        voice = (sdef.get("voice") or "").strip()
        if voice in DISALLOWED_VOICES:
            errors.append(f"Cast '{spk}': voice '{voice}' is disallowed (no Central Vietnamese voices).")
        dlv = sdef.get("delivery")
        if dlv and dlv not in VALID_DELIVERIES:
            errors.append(f"Cast '{spk}': invalid delivery '{dlv}' (valid: {sorted(VALID_DELIVERIES)}).")

    # 2. Opening structure & runtime
    if len(scenes) >= 3:
        s1, s2, s3 = scenes[0], scenes[1], scenes[2]
        if not s1.get("lines") and not s1.get("narration"):
            errors.append("Scene 1 (Cold-Open Hook) must contain narration/lines.")
        if s2.get("environment") != "intro_title_card":
            errors.append(f"Scene 2 must be 'intro_title_card', got '{s2.get('environment')}'.")
        if s2.get("actors"):
            errors.append("Scene 2 ('intro_title_card') must have empty actors [].")
        if story_theme and story_theme != "watchtower" and s2.get("title_theme") != story_theme:
            errors.append(
                f"Scene 2 ('intro_title_card') in a '{story_theme}' story must set title_theme='{story_theme}'."
            )
        s3_lines = s3.get("lines") or []
        if not any(ln.get("speaker", "narrator") != "narrator" for ln in s3_lines):
            errors.append("Scene 3 (Protagonist Self-Intro) should be spoken by a character, not narrator.")

    total_words = 0
    total_pauses = 0.0
    unique_envs: set[str] = set()
    prev_sigs: list[tuple[Any, ...]] = []

    for idx, sc in enumerate(scenes, start=1):
        sid = sc.get("id", idx)
        env = sc.get("environment", "")
        shot = sc.get("camera_shot", "medium_left")
        sfx = sc.get("sfx", "none")

        if catalog["environments"] and env not in catalog["environments"]:
            errors.append(f"Scene {sid}: unknown environment '{env}'.")
        if allowed_theme_envs and env and env not in allowed_theme_envs:
            errors.append(
                f"Scene {sid}: environment '{env}' leaks from another story_theme (not allowed in '{story_theme}')."
            )
        unique_envs.add(env)

        if sfx and sfx not in catalog["sfx"]:
            errors.append(f"Scene {sid}: unknown sfx '{sfx}'.")
        for ev_i, ev in enumerate(sc.get("sfx_events") or [], start=1):
            ev_sfx = str(ev.get("sfx") or "")
            if ev_sfx and ev_sfx not in catalog["sfx"]:
                errors.append(f"Scene {sid}: sfx_events[{ev_i}] unknown sfx '{ev_sfx}'.")

        lines = sc.get("lines") or []
        if not lines and not sc.get("narration"):
            errors.append(f"Scene {sid}: has no dialogue lines or narration.")

        total_pauses += float(sc.get("lead_pause", 0.22)) + float(sc.get("tail_pause", 0.32))
        scene_text_parts: list[str] = []
        for l_i, ln in enumerate(lines, start=1):
            spk = ln.get("speaker", "narrator")
            if cast and spk not in cast:
                errors.append(f"Scene {sid} line {l_i}: speaker '{spk}' missing from cast.")
            dlv = ln.get("delivery")
            if dlv and dlv not in VALID_DELIVERIES:
                errors.append(f"Scene {sid} line {l_i}: invalid delivery '{dlv}'.")
            txt = (ln.get("text") or "").strip()
            total_words += len(txt.split())
            total_pauses += float(ln.get("pause_after", 0.22))
            scene_text_parts.append(txt)
        if not lines and sc.get("narration"):
            txt = str(sc["narration"]).strip()
            total_words += len(txt.split())
            scene_text_parts.append(txt)
        full_text = " ".join(scene_text_parts)

        # Anti-repetition checks
        sig = _scene_state_sig(sc)
        if len(prev_sigs) >= 2 and prev_sigs[-1][:2] == prev_sigs[-2][:2] == sig[:2]:
            errors.append(f"Scene {sid}: 3+ consecutive scenes repeat exact ({env}, {shot}).")
        elif len(prev_sigs) >= 1 and prev_sigs[-1] == sig:
            warnings.append(f"Scene {sid}: repeats identical backdrop, shot & actors as previous scene.")
        prev_sigs.append(sig)

        # Actors spatial + expression checks
        actors = sc.get("actors") or []
        stand_actors = [a for a in actors if not a.get("behind_window")]
        for a in actors:
            cid = a.get("char_id", "")
            if cid not in characters:
                errors.append(f"Scene {sid}: actor '{cid}' missing from characters map.")
            expr = a.get("expression", "neutral")
            if catalog["expressions"] and expr not in catalog["expressions"]:
                errors.append(f"Scene {sid}: actor '{cid}' invalid expression '{expr}'.")
            if env == "exterior_porch_rain" and a.get("action") == "knock":
                xp = float(a.get("x_pct", a.get("x_end_pct", 0.46)))
                if xp > 0.54:
                    errors.append(
                        f"Scene {sid}: knocking actor '{cid}' at x_pct={xp:.2f} overlaps closed porch door (must be <= 0.54)."
                    )

        # Grounding & pairwise overlap
        for frac in (0.0, 1.0):
            xs: list[tuple[str, float]] = []
            for s_i, a in enumerate(stand_actors):
                x, fy = _resolve_actor_x_and_foot(a, s_i, len(stand_actors), shot, env, characters, 1920.0, 1080.0, frac)
                xs.append((a.get("char_id", f"actor{s_i}"), x))
                if not (0.12 * 1920.0 <= x <= 0.88 * 1920.0):
                    errors.append(f"Scene {sid}: actor '{a.get('char_id')}' x={x:.0f}px outside safe margins [230..1690].")
                if shot != "closeup_center" and env != "guard_post_desk":
                    if not (0.74 * 1080.0 <= fy <= 0.91 * 1080.0):
                        errors.append(
                            f"Scene {sid}: actor '{a.get('char_id')}' footY={fy:.0f}px off valid floor band [799..983]."
                        )
            for i in range(len(xs)):
                for j in range(i + 1, len(xs)):
                    if abs(xs[i][1] - xs[j][1]) < 0.16 * 1920.0:
                        errors.append(
                            f"Scene {sid}: actors '{xs[i][0]}' and '{xs[j][0]}' overlap horizontally (dx < 307px)."
                        )

        # Voice-to-visual continuity
        if actors and SOAKED_RE.search(full_text):
            if not any(bool(a.get("wet")) for a in actors):
                errors.append(f"Scene {sid}: dialogue describes drenched/dripping person but no actor has wet=true.")

        if OUTDOOR_KNOCK_RE.search(full_text) and actors:
            has_knock_actor = any(a.get("action") == "knock" for a in actors)
            if has_knock_actor and env in INTERIOR_ENVS and not any(a.get("behind_window") for a in actors):
                errors.append(
                    f"Scene {sid}: actor performing outdoor 'knock' placed in indoor env '{env}' without behind_window=true."
                )

        if LIGHTNING_RE.search(full_text):
            if not sc.get("lightning") and sfx not in ("thunder_crack", "thunder_distant"):
                warnings.append(f"Scene {sid}: mentions lightning/thunder without lightning=true or thunder SFX.")

        # 5 Hard Immersion & Physical Staging Checks
        if env in DOOR_ENVS:
            door_state = sc.get("door_open") or "closed"
            has_left_walker = any(
                a.get("x_start_pct") is not None and float(a.get("x_start_pct")) < 0.45
                for a in stand_actors
            )
            has_through_door = any(bool(a.get("through_door")) for a in stand_actors)
            for s_i, a in enumerate(stand_actors):
                cid = a.get("char_id", f"actor{s_i}")
                x0, _ = _resolve_actor_x_and_foot(a, s_i, len(stand_actors), shot, env, characters, 1920.0, 1080.0, 0.0)
                x1, _ = _resolve_actor_x_and_foot(a, s_i, len(stand_actors), shot, env, characters, 1920.0, 1080.0, 1.0)
                xp0, xp1 = x0 / 1920.0, x1 / 1920.0
                if door_state == "closed" and (xp0 > 0.54 or xp1 > 0.54):
                    errors.append(
                        f"Scene {sid}: closed-door overlap in '{env}' — '{cid}' reaches x={max(xp0, xp1):.2f} (> 0.54)."
                    )
                elif door_state == "open" and a.get("x_start_pct") is None and a.get("x_end_pct") is None and xp0 > 0.54:
                    errors.append(
                        f"Scene {sid}: open-door standing collision in '{env}' — stationary '{cid}' at x={xp0:.2f} (> 0.54)."
                    )
                elif door_state == "opening":
                    if a.get("through_door"):
                        xs_p = a.get("x_start_pct")
                        xe_p = a.get("x_end_pct")
                        if xs_p is None or xe_p is None or float(xs_p) < 0.62 or float(xe_p) >= float(xs_p):
                            errors.append(
                                f"Scene {sid}: through_door actor '{cid}' must enter from doorway (x_start_pct>=0.62 -> x_end_pct<start)."
                            )
                    elif has_through_door and (xp0 > 0.46 or xp1 > 0.46):
                        errors.append(
                            f"Scene {sid}: indoor actor '{cid}' at x={max(xp0, xp1):.2f} blocks doorway entry (> 0.46) during through_door."
                        )
                    elif (not has_through_door) and has_left_walker and a.get("x_start_pct") is None and xp0 > 0.54:
                        errors.append(
                            f"Scene {sid}: stationary actor '{cid}' at x={xp0:.2f} (> 0.54) blocks doorway while left actor walks."
                        )
            if door_state == "open" and LOCKED_DOOR_CONTRADICT_RE.search(full_text):
                errors.append(
                    f"Scene {sid}: '{env}' has door_open='open' while dialogue describes a locked/sealed door barrier."
                )

        if story_theme not in ("", "watchtower", "railway") and any(bool(a.get("behind_window")) for a in actors) and WINDOW_FEET_FLOAT_RE.search(full_text):
            errors.append(
                f"Scene {sid}: behind_window actor dialogue mentions floating body/shoes (window is chest-up bust framing)."
            )

        if actors and (sc.get("crimson_twist") or shot == "shake_horror" or HORROR_BEAT_RE.search(full_text)):
            for a in actors:
                if a.get("expression") == "relieved":
                    errors.append(
                        f"Scene {sid}: actor '{a.get('char_id')}' uses 'relieved' expression during a horror/storm beat."
                    )

        if story_theme == "railway" and RAILWAY_LEAK_TEXT_RE.search(full_text):
            errors.append(f"Scene {sid}: railway dialogue mentions watchtower/wooden-cabin wording (e.g. 'sàn gỗ').")

    wpm = 225.0 if tempo <= 0.96 else 255.0
    est_min = (total_words / wpm) + (total_pauses / 60.0)
    if len(scenes) >= 20:
        if len(unique_envs) < 7:
            errors.append(f"Long movie uses only {len(unique_envs)} environments (minimum 7 required).")
        if est_min < 8.5 or est_min > 16.5:
            msg = f"Estimated runtime {est_min:.2f} min ({total_words} words) outside 8.5–16.5 min target."
            if strict:
                warnings.append(msg)
            else:
                warnings.append(msg)

    # Cross-scene continuity, flashback & three-rule structure (themed movies only)
    if story_theme and story_theme not in ("watchtower", "railway"):
        for c_sid, c_kind, c_msg in audit_continuity(cfg) + audit_story_structure(cfg):
            where = f"Scene {c_sid}" if c_sid else "Movie"
            errors.append(f"{where}: [{c_kind}] {c_msg}")

    return errors, warnings


def audit_tts_loudness(tts_dir: Path, timeline: list[dict[str, Any]]) -> dict[str, float]:
    """Measure active 20ms-frame speech RMS (dBFS) per speaker across synthesized TTS lines."""
    speaker_samples: dict[str, list[np.ndarray]] = {}
    hop = max(1, SAMPLE_RATE // 50)

    for sc in timeline:
        sid = int(sc.get("id", 0))
        for l_i, lt in enumerate(sc.get("line_timings") or [], start=1):
            spk = lt.get("speaker", "narrator")
            mp3_path = tts_dir / f"line_{sid:02d}_{l_i:02d}.mp3"
            if not mp3_path.exists():
                continue
            stereo = decode_audio_to_stereo_f32(mp3_path, SAMPLE_RATE)
            mono = 0.5 * (stereo[:, 0] + stereo[:, 1])
            usable = (len(mono) // hop) * hop
            if usable >= hop:
                frames = mono[:usable].reshape(-1, hop)
                f_rms = np.sqrt(np.mean(frames ** 2, axis=1))
                thresh = max(0.012, 0.15 * float(np.max(f_rms)))
                act = frames[f_rms > thresh].ravel()
                if len(act) > 0:
                    speaker_samples.setdefault(spk, []).append(act)

    report: dict[str, float] = {}
    for spk, chunks in sorted(speaker_samples.items()):
        joined = np.concatenate(chunks)
        rms = float(np.sqrt(np.mean(joined ** 2)))
        dbfs = 20.0 * math.log10(max(1e-7, rms))
        report[spk] = round(dbfs, 2)
        print(f"[audio-qa] speaker={spk:<14s} active_rms={rms:.4f} ({dbfs:.2f} dBFS)")

    if len(report) >= 2:
        spread = max(report.values()) - min(report.values())
        print(f"[audio-qa] Speaker loudness spread: {spread:.2f} dB")
        if spread > 2.5:
            print(f"[audio-qa] WARNING: Loudness spread {spread:.2f} dB exceeds 2.5 dB threshold!")
    return report


def main() -> int:
    parser = argparse.ArgumentParser(description="Hard QA Linter for 2D Horror Movie JSON scripts.")
    parser.add_argument("script", help="Path to *_2d_movie.json")
    parser.add_argument("--strict", action="store_true", help="Exit non-zero on errors (and report warnings).")
    args = parser.parse_args()

    cfg = json.loads(Path(args.script).read_text(encoding="utf-8"))
    errors, warnings = validate_movie_script(cfg, strict=args.strict)

    for w in warnings:
        print(f"[QA WARNING] {w}")
    for e in errors:
        print(f"[QA ERROR]   {e}")

    scenes = cfg.get("scenes") or []
    words = sum(len((ln.get("text") or "").split()) for sc in scenes for ln in (sc.get("lines") or []))
    envs = len({sc.get("environment") for sc in scenes})
    print(f"[QA SUMMARY] Scenes={len(scenes)} | UniqueEnvs={envs} | Words={words} | Errors={len(errors)} | Warnings={len(warnings)}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
