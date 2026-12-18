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
   - Outdoor rain/knocking: use exterior (`exterior_porch_rain`, `rainy_station_platform`) OR interior with `behind_window: true` (`window_peek_inside`, `train_carriage_interior`).
   - Drenched/dripping narration: set `"wet": true` on the soaked actor.
   - Entering a building/carriage: bridge exterior and interior with `door_opening_entry` or `train_vestibule_door` (`"door_open": "opening"`).
   - Lightning/thunder mentions: pair `"lightning": true` + `thunder_crack` / `thunder_distant`.
5. **Automated QA & Visual Gate (MANDATORY Before Commit/Run):**
   - Run `python validate_2d_movie.py <script.json> --strict` -> MUST pass with `0 errors`.
   - Run `--dry-preview` (both Canvas2D and `--engine remotion` when modified) and inspect the key 1080p PNG previews visually.
   - Note that `run_2d_movie.py` also runs `audit_tts_loudness` after VieNeu-TTS synthesis to verify all voices (`elder_male`, `young_male`, `female`, `narrator`) sit within `±2.5 dB`.
