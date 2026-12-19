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
    "urban_natural",
    "urban_host",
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


URBAN_VALID_ENVS = {
    "vn_title_card_urban",
    "vn_sidewalk_trada",
    "vn_shark_stage",
    "vn_shark_hq_exterior",
    "vn_shark_hq_lobby",
    "vn_apax_center_closed",
    "vn_ngatu_chieu",
    "vn_cong_dai_hoc",
    "vn_cafe_hoithao",
    "vn_street_ride",
    "vn_sep_k_office",
    "vn_phong_tro_scam",
    "vn_xuong_lua_ga",
    "vn_alley_camdo_night",
}
URBAN_VALID_SFX = {
    "none",
    "app_ting",
    "dieu_cay",
    "dieu_cay_rit",
    "cash_ting",
    "record_scratch",
    "vine_boom",
    "comic_pop",
    "motorbike_hum",
    "comic_crash",
    "phone_buzz",
    "siren_far",
    "impact_twist",
    "slide_click",
    "tape_rewind",
    "knock_3",
}


def validate_urban_script(cfg: dict[str, Any]) -> tuple[list[str], list[str]]:
    """Validate UrbanMovie2D ('Tổ Dân Phố Số 9') scripts for actors, SFX, overlaps, and anti-moonwalk."""
    errors: list[str] = []
    warnings: list[str] = []

    cast = cfg.get("cast") or {}
    characters = cfg.get("characters") or {}
    scenes = cfg.get("scenes") or []
    if not scenes:
        return ["Script has zero scenes."], warnings

    for spk, sdef in cast.items():
        cid = sdef.get("char_id")
        if cid and cid not in characters:
            errors.append(f"Cast '{spk}': references missing character '{cid}'.")
        voice = (sdef.get("voice") or "").strip()
        if voice in DISALLOWED_VOICES:
            errors.append(f"Cast '{spk}': voice '{voice}' is disallowed (no Central Vietnamese voices).")

    for idx, sc in enumerate(scenes, start=1):
        sid = sc.get("id", idx)
        env = sc.get("environment", "")
        if env not in URBAN_VALID_ENVS:
            errors.append(f"Scene {sid}: unknown urban environment '{env}'.")

        sfx = str(sc.get("sfx") or "none").strip()
        if sfx and sfx not in URBAN_VALID_SFX:
            errors.append(f"Scene {sid}: unknown urban sfx '{sfx}'.")

        actors = sc.get("actors") or []
        present_ids: set[str] = set()
        front_positions: list[tuple[str, float, float]] = []
        for a in actors:
            cid = a.get("char_id", "")
            if cid not in characters:
                errors.append(f"Scene {sid}: actor '{cid}' missing from characters map.")
            present_ids.add(cid)

            act = a.get("action", "idle")
            if act in ("walk", "run_panic"):
                xs = a.get("x_start_pct")
                xe = a.get("x_end_pct")
                if xs is None or xe is None or abs(float(xe) - float(xs)) <= 0.005:
                    errors.append(
                        f"Scene {sid}: actor '{cid}' uses '{act}' without moving (x_start_pct != x_end_pct)."
                    )

            xp = float(a.get("x_pct", a.get("x_end_pct", 0.5)))
            fy = float(a.get("foot_y_pct", 0.855))
            is_back = a.get("depth_layer") == "back" or (a.get("foot_y_pct") is not None and fy < 0.81)
            is_rider = act in ("ride_driver", "ride_passenger")
            if not is_back and not is_rider:
                front_positions.append((cid, xp, fy))

        for i in range(len(front_positions)):
            for j in range(i + 1, len(front_positions)):
                c1, x1, f1 = front_positions[i]
                c2, x2, f2 = front_positions[j]
                if abs(f1 - f2) < 0.04 and abs(x1 - x2) < 0.145:
                    errors.append(
                        f"Scene {sid}: front actors '{c1}' and '{c2}' too close horizontally (dx={abs(x1-x2):.3f} < 0.145)."
                    )

        for l_i, ln in enumerate(sc.get("lines") or [], start=1):
            spk = ln.get("speaker", "")
            if cast and spk and spk not in cast:
                errors.append(f"Scene {sid} line {l_i}: speaker '{spk}' missing from cast.")
            lsfx = str(ln.get("sfx") or "").strip()
            if lsfx and lsfx not in URBAN_VALID_SFX:
                errors.append(f"Scene {sid} line {l_i}: unknown urban sfx '{lsfx}'.")
            for ov_cid in (ln.get("actor_overrides") or {}).keys():
                if ov_cid not in present_ids:
                    errors.append(
                        f"Scene {sid} line {l_i}: actor_overrides references '{ov_cid}' who is not in scene actors."
                    )

    return errors, warnings


DOC_VALID_ENVS = {
    "chapter_card",
    "bo_cao_lanh_river",
    "bo_flower_stall_dongthap",
    "bo_net_cafe_2017",
    "bo_pubg_erangel",
    "bo_esports_lan_stage",
    "bo_stream_studio_rgb",
    "bo_refund_hangout",
    "bo_saigon_banh_trang",
    "bo_park_hyatt_wedding",
    "bo_world_travel_outro",
}
DOC_VALID_TRANSITIONS = {"crossfade", "wipe_gold", "wipe_crimson", "zoom_punch", "flash_white", "cut"}
DOC_VALID_PARTICLES = {"none", "dust_gold", "sparks_red", "hearts", "confetti", "snow_bokeh"}
DOC_VALID_ACTIONS = {
    "idle",
    "walk",
    "enter_left",
    "enter_right",
    "wave_greet",
    "celebrate",
    "laugh_shake",
    "talk_hype",
    "clap_cheer",
    "bow_thanks",
}


def validate_streamer_doc_script(cfg: dict[str, Any], repo_root: Path | None = None) -> tuple[list[str], list[str]]:
    """Validate StreamerDoc2D biographical documentary scripts (assets, cast, framing, runtime)."""
    errors: list[str] = []
    warnings: list[str] = []
    if repo_root is None:
        repo_root = Path(__file__).resolve().parent.parent
    pub_dir = repo_root / "remotion_studio" / "public"

    cast = cfg.get("cast") or {}
    characters = cfg.get("characters") or {}
    scenes = cfg.get("scenes") or []
    tempo = float(cfg.get("tts_tempo", 0.96))

    if not scenes:
        return ["Script has zero scenes."], warnings

    def _check_asset(rel_src: str | None, ctx: str) -> None:
        if not rel_src:
            return
        if not (pub_dir / rel_src).is_file():
            errors.append(f"{ctx}: missing public asset '{rel_src}'.")

    for cid, cdef in characters.items():
        _check_asset(cdef.get("sprite_src"), f"Character '{cid}'")
        head_key = "rambo_refund" if cid == "rambo" else cid
        _check_asset(f"tui_ten_bo/heads/{head_key}.png", f"Character '{cid}' head rig")
    _check_asset("tui_ten_bo/props/refund_crest.png", "Refund Gaming chest crest")
    _check_asset("tui_ten_bo/props/refund_wall_logo.png", "Refund Gaming wall logo")

    for spk, sdef in cast.items():
        cid = sdef.get("char_id")
        if cid and cid not in characters:
            errors.append(f"Cast '{spk}': references missing character '{cid}'.")
        voice = (sdef.get("voice") or "").strip()
        if voice in DISALLOWED_VOICES:
            errors.append(f"Cast '{spk}': voice '{voice}' is disallowed (no Central Vietnamese voices).")

    total_words = 0
    total_pauses = 0.0
    for idx, sc in enumerate(scenes, start=1):
        sid = sc.get("id", idx)
        env = sc.get("environment", "")
        if env not in DOC_VALID_ENVS:
            errors.append(f"Scene {sid}: unknown doc environment '{env}'.")
        if sc.get("bg_src"):
            _check_asset(sc.get("bg_src"), f"Scene {sid} bg_src")

        trans = sc.get("transition")
        if trans and trans not in DOC_VALID_TRANSITIONS:
            errors.append(f"Scene {sid}: unknown transition '{trans}'.")
        part = sc.get("particles")
        if part and part not in DOC_VALID_PARTICLES:
            errors.append(f"Scene {sid}: unknown particles '{part}'.")
        sfx = str(sc.get("sfx") or "none").strip()
        if sfx and sfx not in URBAN_VALID_SFX:
            errors.append(f"Scene {sid}: unknown sfx '{sfx}'.")

        pcard = sc.get("photo_card")
        if pcard:
            _check_asset(pcard.get("src"), f"Scene {sid} photo_card")

        actors = sc.get("actors") or []
        present_ids: set[str] = set()
        positions: list[tuple[str, float, float]] = []
        for a in actors:
            cid = a.get("char_id", "")
            if cid not in characters:
                errors.append(f"Scene {sid}: actor '{cid}' missing from characters map.")
            present_ids.add(cid)
            act = a.get("action", "idle")
            if act not in DOC_VALID_ACTIONS:
                errors.append(f"Scene {sid}: actor '{cid}' has invalid action '{act}'.")
            xp = float(a.get("x_pct", a.get("x_end_pct", 0.5)))
            fy = float(a.get("foot_y_pct", 0.835))
            if not (0.08 <= xp <= 0.92):
                errors.append(f"Scene {sid}: actor '{cid}' x_pct={xp:.2f} outside safe range [0.08..0.92].")
            if fy > 0.855:
                errors.append(f"Scene {sid}: actor '{cid}' foot_y_pct={fy:.3f} > 0.855 risks overlapping subtitle bar.")
            positions.append((cid, xp, fy))
            if pcard and pcard.get("position") == "right" and xp > 0.50:
                errors.append(f"Scene {sid}: actor '{cid}' at x={xp:.2f} overlaps right photo_card.")
            if pcard and pcard.get("position") == "left" and xp < 0.50:
                errors.append(f"Scene {sid}: actor '{cid}' at x={xp:.2f} overlaps left photo_card.")

        for i in range(len(positions)):
            for j in range(i + 1, len(positions)):
                c1, x1, f1 = positions[i]
                c2, x2, f2 = positions[j]
                dx = abs(x1 - x2)
                if abs(f1 - f2) < 0.04:
                    if dx < 0.14:
                        errors.append(
                            f"Scene {sid}: same-row actors '{c1}' and '{c2}' too close horizontally (dx={dx:.3f} < 0.14)."
                        )
                elif dx < 0.06:
                    errors.append(
                        f"Scene {sid}: staggered actors '{c1}' and '{c2}' overlap faces across rows (dx={dx:.3f} < 0.06)."
                    )

        total_pauses += float(sc.get("lead_pause", 0.25)) + float(sc.get("tail_pause", 0.35))
        lines = sc.get("lines") or []
        if not lines:
            errors.append(f"Scene {sid}: has zero dialogue/narration lines.")
        for l_i, ln in enumerate(lines, start=1):
            spk = ln.get("speaker", "narrator")
            if cast and spk not in cast:
                errors.append(f"Scene {sid} line {l_i}: speaker '{spk}' missing from cast.")
            lsfx = str(ln.get("sfx") or "").strip()
            if lsfx and lsfx not in URBAN_VALID_SFX:
                errors.append(f"Scene {sid} line {l_i}: unknown sfx '{lsfx}'.")
            if ln.get("photo_card"):
                _check_asset(ln["photo_card"].get("src"), f"Scene {sid} line {l_i} photo_card")
            for ov_cid, ov in (ln.get("actor_overrides") or {}).items():
                if ov_cid not in present_ids:
                    errors.append(f"Scene {sid} line {l_i}: actor_overrides references absent actor '{ov_cid}'.")
                if isinstance(ov, dict) and ov.get("sprite_src"):
                    _check_asset(ov["sprite_src"], f"Scene {sid} line {l_i} override sprite_src")
            total_words += len((ln.get("text") or "").split())
            total_pauses += float(ln.get("pause_after", 0.22))

    # Realistic Vietnamese documentary speech rate (~210-225 WPM at tempo 0.96)
    wpm = 215.0 * (tempo / 0.96)
    est_min = (total_words / max(150.0, wpm)) + (total_pauses / 60.0)
    if est_min < 8.8 or est_min > 11.8:
        warnings.append(f"Estimated runtime {est_min:.2f} min ({total_words} words) outside 9.0–11.5 min target.")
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
    comp = cfg.get("remotion_comp", "HorrorMovie2D")
    if comp == "StreamerDoc2D":
        errors, warnings = validate_streamer_doc_script(cfg)
    elif comp == "UrbanMovie2D":
        errors, warnings = validate_urban_script(cfg)
    else:
        errors, warnings = validate_movie_script(cfg, strict=args.strict)

    for w in warnings:
        print(f"[QA WARNING] {w}")
    for e in errors:
        print(f"[QA ERROR]   {e}")

    scenes = cfg.get("scenes") or []
    words = sum(len((ln.get("text") or "").split()) for sc in scenes for ln in (sc.get("lines") or []))
    envs = len({sc.get("bg_src") or sc.get("environment") for sc in scenes})
    tempo = float(cfg.get("tts_tempo", 0.96))
    pauses = sum(float(sc.get("lead_pause", 0.25)) + float(sc.get("tail_pause", 0.35)) + sum(float(ln.get("pause_after", 0.22)) for ln in (sc.get("lines") or [])) for sc in scenes)
    wpm = 255.0 * tempo if comp == "UrbanMovie2D" else 215.0 * (tempo / 0.96)
    est_min = (words / max(150.0, wpm)) + (pauses / 60.0)
    print(f"[QA SUMMARY] Comp={comp} | Scenes={len(scenes)} | UniqueBGs={envs} | Words={words} | EstRuntime={est_min:.2f}min | Errors={len(errors)} | Warnings={len(warnings)}")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
