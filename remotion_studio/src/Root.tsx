import React from "react";
import { Composition } from "remotion";
import { HorrorMovieComposition } from "./HorrorMovieComposition";
import { UrbanMovieComposition } from "./UrbanMovieComposition";
import { StreamerMovieComposition } from "./StreamerMovieComposition";
import type { MovieTimeline } from "./types";

const FALLBACK_TIMELINE: MovieTimeline = {
  fps: 24,
  total_frames: 96,
  width: 1920,
  height: 1080,
  characters: {},
  scenes: [
    {
      id: 1,
      environment: "intro_title_card",
      camera_shot: "wide_establishing",
      frame_start: 1,
      frame_end: 96,
      actors: [],
    },
  ],
  lipsync_segments: [],
};

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="HorrorMovie2D"
        component={HorrorMovieComposition}
        durationInFrames={FALLBACK_TIMELINE.total_frames}
        fps={FALLBACK_TIMELINE.fps}
        width={FALLBACK_TIMELINE.width}
        height={FALLBACK_TIMELINE.height}
        defaultProps={{ timeline: FALLBACK_TIMELINE }}
        calculateMetadata={({ props }) => {
          const tl = props.timeline || FALLBACK_TIMELINE;
          return {
            durationInFrames: Math.max(1, Number(tl.total_frames || 96)),
            fps: Number(tl.fps || 24),
            width: Number(tl.width || 1920),
            height: Number(tl.height || 1080),
          };
        }}
      />
      <Composition
        id="UrbanMovie2D"
        component={UrbanMovieComposition}
        durationInFrames={FALLBACK_TIMELINE.total_frames}
        fps={FALLBACK_TIMELINE.fps}
        width={FALLBACK_TIMELINE.width}
        height={FALLBACK_TIMELINE.height}
        defaultProps={{ timeline: FALLBACK_TIMELINE }}
        calculateMetadata={({ props }) => {
          const tl = props.timeline || FALLBACK_TIMELINE;
          return {
            durationInFrames: Math.max(1, Number(tl.total_frames || 96)),
            fps: Number(tl.fps || 24),
            width: Number(tl.width || 1920),
            height: Number(tl.height || 1080),
          };
        }}
      />
      <Composition
        id="StreamerDoc2D"
        component={StreamerMovieComposition}
        durationInFrames={FALLBACK_TIMELINE.total_frames}
        fps={FALLBACK_TIMELINE.fps}
        width={FALLBACK_TIMELINE.width}
        height={FALLBACK_TIMELINE.height}
        defaultProps={{ timeline: FALLBACK_TIMELINE }}
        calculateMetadata={({ props }) => {
          const tl = props.timeline || FALLBACK_TIMELINE;
          return {
            durationInFrames: Math.max(1, Number(tl.total_frames || 96)),
            fps: Number(tl.fps || 30),
            width: Number(tl.width || 1920),
            height: Number(tl.height || 1080),
          };
        }}
      />
    </>
  );
};
