---
name: horror-2d-director
description: >-
  Enforce strict cinematic structure, voice-to-visual continuity, spatial floor grounding,
  multi-voice loudness parity, and pre-render QA validation when writing or modifying
  2D Vietnamese horror movie scripts and scenes in vps-shorts-factory.
---

# Horror 2D Director & Continuity Gate

Follow this mandatory workflow whenever creating, editing, or reviewing a `*_2d_movie.json` horror movie script.

## Mandatory 5-Part Checklist

1. **Opening Structure (Scenes 1–3):**
   - **Scene 1:** Cold-Open Hook summarizing the mystery over a dramatic storm/location establishing shot (`actors: []`).
   - **Scene 2:** `intro_title_card` (`actors: []`, `midnight_chime` SFX, `title_eyebrow`, `title_main`, `title_sub`; MUST set `title_theme: "railway"` for railway stories).
   - **Scene 3:** First-person protagonist self-introduction (`speaker != "narrator"`), animated `walk` entry (`x_start_pct -> x_end_pct`).
2. **Runtime, Expressive Voice Acting & Anti-Repetition (12–15 Minutes Target):**
   - At `tts_tempo: 0.94`, aim for **2,750–3,100 Vietnamese words** (~42–46 scenes). Use short punctuated beats (`...`, `!`, `?`) and `delivery` tags (`hook_dramatic`, `storyteller`, `conversational`, `stern`, `urgent`, `whisper_eerie`, `ghost`, `radio_static`) plus captivating Bắc/Nam VieNeu storytelling presets ONLY (`Thiện Minh`, `Đức Trí`, `Thanh Bình`, `Thiền Tâm Đức`, `Thái Sơn`, `Xuân Vĩnh`, `Quốc Tuấn`, `Adam bựa`, `Hải Đăng`, `Phạm Tuyên`, `Quỳnh Anh`, `Mỹ Duyên`, `Ngọc Linh`, `Kim Thanh`, `Thục Đoan`, `Trúc Ly`, `Ngọc Huyền`, `Đoan Trang`, `Minh Đức`, `Mai Anh` — NEVER use miền Trung `Quang Sơn` or `Ngọc Trân`). Optional `voices/<speaker>.wav` clips auto-clone per speaker.
   - Use **at least 7 distinct environments** (`./references/script_schema_and_checklist.md`) strictly isolated by `story_theme` (`watchtower` vs `railway` — NEVER leak cabin/pine backdrops into railway episodes).
   - **NEVER** repeat the same `(environment, camera_shot, actors, flags)` in adjacent scenes.
3. **Physical Floor Grounding & Non-Overlap:**
   - Characters stand on perspective floor/ground planes (`footY ~ 0.855H`), NEVER on closed doors or walls.
   - `exterior_porch_rain` with `action: "knock"` MUST keep `x_pct <= 0.54` (`facing: 1`) so boots stay on wet porch puddles clear of the closed door.
   - Multi-character shots MUST keep >= `0.16W` horizontal separation (`x_pct: 0.30` and `0.68–0.70`).
   - Behind-desk scenes (`guard_post_desk`) automatically render actors behind the foreground table surface.
4. **Beat-by-Beat Voice-to-Visual Continuity:**
   - Outdoor rain/knocking: use exterior OR interior `*_window` / `*_glass*` with `"behind_window": true` (chest-up bust framing clipped neatly at window sill; NEVER mention shoes/feet/floating in dialogue).
   - Closed/open door environments (`DOOR_ENVS`, doorway at `0.60..0.86`): keep indoor/stationary actors safely at `x_pct <= 0.52`.
   - Entering through an opening door: set `"door_open": "opening"` + `"through_door": true`, `"x_start_pct": 0.73` -> `"x_end_pct": 0.54` (`facing: -1`), with indoor actors at `<= 0.44`; never jump actors in front of a closed door or reverse walk out of the opposite wall.
   - Never use `"expression": "relieved"` during `crimson_twist`, `shake_horror`, lightning/thunder, or door-banging beats.
5. **Automated QA & Visual Gate (MANDATORY Before Commit/Run):**
   - Run `python validate_2d_movie.py <script.json> --strict` -> MUST pass with `0 errors`.
   - Run `--dry-preview` (both Canvas2D and `--engine remotion` when modified) and inspect the key 1080p PNG previews visually.
   - Note that `run_2d_movie.py` also runs `audit_tts_loudness` after VieNeu-TTS synthesis to verify all voices (`elder_male`, `young_male`, `female`, `narrator`) sit within `±2.5 dB`.
6. **Flashback & Rule Cards (MANDATORY for themed movies):**
   - SHOW past incidents as a 3–5 scene `flashback: true` block (cause -> moment -> aftermath) with `flashback_label`, living `_xua` characters, soft transitions in/out, and a return scene that reconnects to the exact pre-flashback location. Never only narrate the incident.
   - Each of the 3 rules gets its own scene with `rule_card {number, kind: "rule", text<=78}` + `sfx: stinger` + `lead_pause: 0.9`; each rule is later broken in a scene with `rule_card {kind: "violation"}` + `flash_white`.
   - Cross-scene continuity (speaker on screen, wet persistence, no env jump without door/window bridge, no pop-in, weather steady, dawn only at the end) is enforced by `continuity_rules.py` inside `validate_2d_movie.py --strict`.
