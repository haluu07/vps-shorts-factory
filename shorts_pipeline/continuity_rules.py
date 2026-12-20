"""Cross-scene continuity, flashback and rule-card checks for themed 2D horror movie scripts.

Used by validate_2d_movie.py (hard errors) and tools/continuity_audit.py (reporting).
"""

from __future__ import annotations

import re
from typing import Any

EXTERIOR_RE = re.compile(
    r"(_(rainy_street|highway_night|scale_pad|dawn_[a-z_]+|rainy_entrance|dawn_deck|rainy_marquee|dawn_lobby|alley_rain|"
    r"dawn_yard|cliff_sea|dawn_ocean|foggy_alley|dawn_alley|muddy_pier|open_deck|dawn_riverbank|market_rain|market_dawn|"
    r"ramp_entrance|dawn_courtyard|dawn_street|dawn_highway|"
    r"quarantine_street|rooftop_storm|rainy_gate|village_gate|stone_well|communal_yard|bamboo_dike|"
    r"storm_trail|woodshed_storm|mansion_gate|misty_jungle|camp_tent|cliff_slide)$|^flower_market_)"
)
TRANSITIONAL_RE = re.compile(
    r"(window|glass_front|viewport|porthole_view|projection_glass|glass_partition|_door|_entry|barrier_gate|iron_hatch|roller_door|_arch)"
)
DAWN_RE = re.compile(r"dawn")
SOFT_TRANSITIONS = {"crossfade", "dip_black", "flash_white"}
RULE_TEXT_MAX = 78


def is_exterior(env: str) -> bool:
    return bool(EXTERIOR_RE.search(env)) or env.startswith("flower_market")


def audit_continuity(cfg: dict[str, Any]) -> list[tuple[int, str, str]]:
    """Return (scene_id, kind, message) for every continuity problem found."""
    cast = cfg.get("cast") or {}
    scenes = cfg.get("scenes") or []
    n = len(scenes)
    issues: list[tuple[int, str, str]] = []
    wet_state: dict[str, bool] = {}
    prev_present: dict[str, Any] | None = None
    prev_any: dict[str, Any] | None = None

    # Free-narrative (Season 2) strict narrator lip-sync rule: narrator must NOT bind char_id
    if cfg.get("motif") == "free_narrative" and (cast.get("narrator") or {}).get("char_id"):
        issues.append(
            (0, "NARRATOR_LIPSYNC", "free_narrative scripts must NOT set char_id on narrator (prevents character mouth flapping during narration)")
        )

    for sc in scenes:
        sid = int(sc.get("id", 0))
        env = sc.get("environment", "")
        is_fb = bool(sc.get("flashback"))
        actors = sc.get("actors") or []
        ids = {a.get("char_id") for a in actors}
        indoor_ids = {a.get("char_id") for a in actors if not a.get("behind_window")}
        offscreen_spks = set(sc.get("offscreen_speakers") or [])
        spk = [ln.get("speaker", "narrator") for ln in (sc.get("lines") or [])]

        # Offscreen speakers (e.g. ghost speaking behind closed door) must NEVER also stand indoors!
        for os_spk in offscreen_spks:
            os_cid = (cast.get(os_spk) or {}).get("char_id", os_spk)
            if os_cid in indoor_ids:
                issues.append(
                    (sid, "OFFSCREEN_DOOR_CONFLICT", f"'{os_spk}' is listed in offscreen_speakers yet '{os_cid}' is standing indoors in actors")
                )

        # Speakers must be on screen (radio/phone/behind-door/offscreen_speakers excepted)
        if env != "intro_title_card":
            for s in set(spk):
                s_fx = (cast.get(s) or {}).get("fx")
                if s == "narrator" or s_fx in ("radio_static", "phone", "behind_door") or s in offscreen_spks:
                    continue
                cid = (cast.get(s) or {}).get("char_id", s)
                if cid not in ids:
                    issues.append((sid, "VOICE_OFFSCREEN", f"'{s}' speaks but is not on screen"))

        # Flashbacks are a separate time: skip present-day state tracking
        if is_fb:
            if not sc.get("flashback_label"):
                issues.append((sid, "FLASHBACK_LABEL", "flashback scene needs flashback_label (e.g. '5 NĂM TRƯỚC · 23:47')"))
            if prev_any is not None and not prev_any.get("flashback") and sc.get("transition", "cut") not in SOFT_TRANSITIONS:
                issues.append((sid, "FLASHBACK_TRANSITION", "entering a flashback needs crossfade/dip_black/flash_white"))
            prev_any = sc
            continue
        if prev_any is not None and prev_any.get("flashback") and sc.get("transition", "cut") not in SOFT_TRANSITIONS:
            issues.append((sid, "FLASHBACK_TRANSITION", "returning from a flashback needs crossfade/dip_black/flash_white"))

        # Wet persistence until dawn
        if DAWN_RE.search(env):
            wet_state = {}
        for a in actors:
            cid = a.get("char_id")
            if a.get("wet"):
                wet_state[cid] = True
            elif wet_state.get(cid) and not a.get("behind_window") and not DAWN_RE.search(env) and sid < n - 6:
                issues.append((sid, "WET_REGRESSION", f"'{cid}' was wet, now dry"))

        if prev_present is not None and env != "intro_title_card" and prev_present.get("environment") != "intro_title_card":
            pe = prev_present.get("environment", "")
            pids = {a.get("char_id") for a in (prev_present.get("actors") or [])}
            if pe != env:
                shared = pids & ids
                bridge = TRANSITIONAL_RE.search(pe) or TRANSITIONAL_RE.search(env)
                if shared and is_exterior(pe) != is_exterior(env) and not bridge:
                    issues.append((sid, "ENV_JUMP", f"{pe} -> {env} with {sorted(shared)} and no door/window bridge"))
                if sc.get("transition", "cut") == "cut" and is_exterior(pe) != is_exterior(env):
                    issues.append((sid, "HARD_CUT_LOCATION", f"inside/outside change {pe}->{env} on 'cut'"))
            if (
                is_exterior(pe)
                and is_exterior(env)
                and prev_present.get("weather") != sc.get("weather")
                and not DAWN_RE.search(env)
            ):
                issues.append((sid, "WEATHER_FLIP", f"{prev_present.get('weather')} -> {sc.get('weather')} between exterior scenes"))
            if pe == env and not (prev_any and prev_any.get("flashback")):
                for a in actors:
                    if (
                        a.get("char_id") not in pids
                        and not a.get("behind_window")
                        and not a.get("through_door")
                        and a.get("x_start_pct") is None
                    ):
                        issues.append((sid, "POP_IN", f"'{a.get('char_id')}' appears in same location without entering"))

        if DAWN_RE.search(env) and sid < n - 8:
            issues.append((sid, "DAWN_TOO_EARLY", env))
        prev_present = sc
        prev_any = sc

    return issues


def audit_story_structure(cfg: dict[str, Any]) -> list[tuple[int, str, str]]:
    """Flashback + story structure checks (supports both Season 1 3-rule and Season 2 free_narrative)."""
    scenes = cfg.get("scenes") or []
    issues: list[tuple[int, str, str]] = []
    motif = str(cfg.get("motif") or "").strip().lower()

    fb_ids = [int(s.get("id", 0)) for s in scenes if s.get("flashback")]
    min_fb = 3 if motif == "free_narrative" else 2
    if len(fb_ids) < min_fb:
        issues.append((0, "FLASHBACK_MISSING", f"movie needs a flashback block (>= {min_fb} scenes with flashback=true) that SHOWS the past incident"))

    if motif == "free_narrative":
        non_title_envs = {
            s.get("environment") for s in scenes if s.get("environment") and s.get("environment") != "intro_title_card"
        }
        if len(non_title_envs) < 10:
            issues.append(
                (0, "ENV_DIVERSITY", f"free_narrative movie uses only {len(non_title_envs)} unique environments (minimum 10 required)")
            )
        for s in scenes:
            if s.get("rule_card"):
                issues.append(
                    (int(s.get("id", 0)), "NO_RULE_CARD", "free_narrative Season 2 script must NOT use rule_card motif")
                )
        return issues

    first_rule: dict[int, int] = {}
    first_violation: dict[int, int] = {}
    for s in scenes:
        rc = s.get("rule_card")
        sid = int(s.get("id", 0))
        if not rc:
            continue
        num = rc.get("number")
        kind = rc.get("kind", "rule")
        text = str(rc.get("text", ""))
        if kind not in ("rule", "violation"):
            issues.append((sid, "RULE_CARD_KIND", f"rule_card.kind must be 'rule' or 'violation', got '{kind}'"))
        if not isinstance(num, int) or num < 1 or num > 3:
            issues.append((sid, "RULE_CARD_NUMBER", "rule_card.number must be 1, 2 or 3"))
            continue
        if not text.strip() or len(text) > RULE_TEXT_MAX:
            issues.append((sid, "RULE_CARD_TEXT", f"rule_card.text must be 1-{RULE_TEXT_MAX} chars (got {len(text)})"))
        if s.get("flashback"):
            issues.append((sid, "RULE_CARD_IN_FLASHBACK", "do not put a rule_card inside a flashback scene"))
        (first_rule if kind == "rule" else first_violation).setdefault(num, sid)

    for num in (1, 2, 3):
        if num not in first_rule:
            issues.append((0, "RULE_CARD_MISSING", f"rule {num} needs a scene with rule_card kind='rule' (slam animation)"))
        if num not in first_violation:
            issues.append((0, "RULE_VIOLATION_MISSING", f"rule {num} needs a scene with rule_card kind='violation' showing it being broken"))
        elif num in first_rule and first_violation[num] <= first_rule[num]:
            issues.append((first_violation[num], "RULE_ORDER", f"violation of rule {num} must come after the rule is introduced (scene {first_rule[num]})"))
    return issues
