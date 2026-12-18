---
name: remotion-studio-2d
description: >-
  Guide for operating, extending, previewing, and rendering the React/TypeScript Remotion 2D
  Horror Studio (remotion_studio/) using spring physics, hierarchical SVG bone rigs, and VPS headless Chrome.
---

# Remotion 2D Horror Studio Workflow

`remotion_studio/` provides a React 18 + TypeScript + Remotion 4 video engine compatible with `movie_timeline.json` produced by `shorts_pipeline/run_2d_movie.py`.

## Key Features
- **Articulated SVG Bone Rigs (`src/components/ChibiRig.tsx`):** Spring-interpolated arm gestures (`knock`, `point`, `reach`, `walk`), breathing, blinking, speaking head-bob, wet droplets, and RMS lip-sync.
- **Layered Vector Backdrops (`src/components/SceneBackdrop.tsx`):** All 18 watchtower & railway environments with CSS depth-of-field blur on `closeup_center`, `<clipPath>` window clipping (`behind_window`), animated doors, and desk foreground occlusion.
- **Native Active-Word Captions (`src/components/SubtitlesOverlay.tsx`):** Synchronized CapCut-style highlighted subtitles driven directly by `line_timings`.

## Local & VPS Commands
- Install & typecheck locally:
  ```bash
  cd remotion_studio
  npm install
  npx tsc --noEmit
  ```
- Launch interactive Remotion Studio UI (scrub every frame visually):
  ```bash
  cd remotion_studio && npm run studio
  ```
- Render 1080p dry preview stills from pipeline:
  ```bash
  cd shorts_pipeline
  python run_2d_movie.py scripts/<script>.json --engine remotion --dry-preview
  ```
- Full headless Linux VPS render (installs Chrome Headless Shell on `/mnt/hdd2/qtech/.../tools/`):
  ```bash
  ENGINE=remotion GPU_ID=0 ./run_2d_movie_pipeline.sh scripts/<script>.json
  ```
