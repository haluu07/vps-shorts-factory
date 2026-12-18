# Project Rules — VPS 2D Horror Movie Studio (`vps-shorts-factory`)

- **Zero Paid APIs:** Never introduce paid external APIs (ElevenLabs, OpenAI, Kling, Runway). All TTS (`VieNeu-TTS`), SFX/BGM (`sound_design.py`), and rendering (`cutout_2d/` or `remotion_studio/`) run locally/on VPS.
- **Strict QA Gate Before Render/Commit:** Always run `python shorts_pipeline/validate_2d_movie.py <script.json> --strict` whenever editing or creating `*_2d_movie.json`. Fix any grounding, continuity, or repetition errors before running VPS jobs or pushing git.
- **Disk Hygiene on VPS:** Never write caches/temp files to `/tmp` or `~/.npm` or `~/.cache`; always route `TMPDIR`, `npm_config_cache`, and Remotion browser cache inside `$ROOT_DIR/tools/` on `/mnt/hdd2`. Keep all `*.sh` scripts strictly Unix LF (`\n`).
- **Character & Scene Art Consistency:** Preserve compact Chibi proportions (`CHIBI_FOOT_Y = 302`) grounded cleanly on floor planes (`~0.855H`), and keep clean flat-vector dark-color backgrounds unless user explicitly sets `AI_BG=1`.
- **Visual Verification:** After any scene geometry or character change, run `--dry-preview` and visually inspect the rendered PNG frames before committing.
