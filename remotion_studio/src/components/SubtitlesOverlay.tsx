import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneSpec } from "../types";

function splitWordBeats(text: string, maxWords = 5): string[][] {
  const clauses = text
    .trim()
    .split(/(?<=[.,!?;:])\s+/)
    .filter(Boolean);
  const beats: string[][] = [];
  for (const clause of clauses) {
    const words = clause.split(/\s+/).filter(Boolean);
    let i = 0;
    while (i < words.length) {
      const rem = words.length - i;
      if (rem <= maxWords) {
        beats.push(words.slice(i));
        break;
      }
      // Avoid 1-word orphan beats (e.g. split 6 words into 3 + 3!)
      if (rem === maxWords + 1) {
        const half = Math.ceil(rem / 2);
        beats.push(words.slice(i, i + half));
        i += half;
      } else {
        beats.push(words.slice(i, i + maxWords));
        i += maxWords;
      }
    }
  }
  return beats;
}

function normalizeSubColor(raw?: string): string {
  if (!raw) return "#ffffff";
  const s = raw.trim();
  if (s.startsWith("&H") || s.startsWith("&h")) return "#ffffff";
  if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return s;
  return "#ffffff";
}

const SPEAKER_COLORS: Record<string, string> = {
  narrator: "#f3f4f6",
  chu_nam: "#ffe0a3",
  ong_tu: "#ffe0a3",
  kien: "#b8e1ff",
  minh: "#b8e1ff",
  chi_hanh: "#ffc8d6",
  co_lan: "#ffc8d6",
  thuc_the: "#ffb3b3",
  bong_den: "#ffb3b3",
  radio_voice: "#9ef0c8",
  loa_tau: "#9ef0c8",
};

export const SubtitlesOverlay: React.FC<{
  scene: SceneSpec;
  width: number;
  height: number;
  styleMode?: "horror" | "urban_capcut";
}> = ({
  scene,
  width,
  height,
  styleMode = "horror",
}) => {
  const localFrame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const globalFrame = localFrame + Math.max(0, (scene.frame_start || 1) - 1);
  const tSec = globalFrame / fps;

  const sceneStartSec = scene.start_sec ?? (scene.frame_start - 1) / fps;
  const speechOrigin = Math.max(0, sceneStartSec + (scene.lead_pause ?? 0.22) - (scene.j_cut_sec ?? 0));

  let activeText = "";
  let activeColor = "#ffffff";
  let activeIdx = -1;
  let activeWords: string[] = [];

  const timings = scene.line_timings || [];
  if (timings.length > 0) {
    for (const lt of timings) {
      const ls = speechOrigin + lt.rel_start;
      const le = ls + Math.max(0.25, lt.dur);
      if (tSec >= ls && tSec <= le) {
        activeColor = normalizeSubColor(lt.subtitle_color || SPEAKER_COLORS[lt.speaker] || "#ffffff");
        const beats = splitWordBeats(lt.text, 5);
        const totalW = beats.reduce((acc, b) => acc + b.length, 0);
        if (totalW > 0) {
          let cursor = ls;
          for (const beat of beats) {
            const bDur = (beat.length / totalW) * lt.dur;
            if (tSec >= cursor && tSec <= cursor + bDur + 0.04) {
              activeWords = beat;
              const rel = Math.max(0, Math.min(0.999, (tSec - cursor) / Math.max(0.05, bDur)));
              activeIdx = Math.floor(rel * beat.length);
              break;
            }
            cursor += bDur;
          }
        }
        break;
      }
    }
  } else if (scene.lines && scene.lines.length > 0) {
    // Dry preview sample fallback: display first line cleanly
    const ln = scene.lines[0];
    const beats = splitWordBeats(ln.text, 5);
    activeWords = beats[0] || [];
    activeColor = SPEAKER_COLORS[ln.speaker || "narrator"] || "#ffffff";
    activeIdx = Math.min(activeWords.length - 1, 1);
  }

  if (activeWords.length === 0) return null;
  activeText = activeWords.join(" ");
  if (!activeText) return null;

  const isVertical = height > width;
  if (styleMode === "urban_capcut") {
    const capFontSize = Math.round(isVertical ? width * 0.056 : height * 0.041);
    const activeWordColor =
      activeColor.toLowerCase() === "#ffd166" || activeColor.toLowerCase() === "#ffd700"
        ? "#72efdd"
        : "#ffd166";
    return (
      <div
        style={{
          position: "absolute",
          left: Math.round(width * (isVertical ? 0.065 : 0.08)),
          right: Math.round(width * (isVertical ? 0.065 : 0.08)),
          bottom: Math.round(height * (isVertical ? 0.145 : 0.028)),
          display: "flex",
          justifyContent: "center",
          pointerEvents: "none",
          zIndex: 60,
        }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            alignItems: "baseline",
            columnGap: isVertical ? 28 : 18,
            rowGap: 8,
            fontFamily: '"Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif',
            fontWeight: 900,
            fontSize: capFontSize,
            lineHeight: 1.18,
            textAlign: "center",
            letterSpacing: 0.3,
          }}
        >
          {activeWords.map((w, idx) => {
            const isAct = idx === activeIdx;
            return (
              <span
                key={idx}
                style={{
                  color: isAct ? activeWordColor : activeColor,
                  display: "inline-block",
                  transform: isAct ? "scale(1.09)" : "scale(1)",
                  transformOrigin: "center bottom",
                  WebkitTextStroke: `${isVertical ? 11 : 8}px #140f0c`,
                  paintOrder: "stroke fill",
                  textShadow: "0 5px 0 #140f0c, 0 10px 20px rgba(0, 0, 0, 0.48)",
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </div>
    );
  }

  const fontSize = Math.round(isVertical ? width * 0.052 : height * 0.042);

  return (
    <div
      style={{
        position: "absolute",
        left: width * (isVertical ? 0.055 : 0.08),
        right: width * (isVertical ? 0.055 : 0.08),
        bottom: height * (isVertical ? 0.165 : 0.065),
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          fontFamily: '"Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif',
          fontWeight: 800,
          fontSize,
          lineHeight: 1.25,
          textAlign: "center",
          padding: "8px 22px",
          borderRadius: 12,
          backgroundColor: "rgba(6, 9, 14, 0.56)",
          textShadow: "0 3px 10px rgba(0, 0, 0, 0.95)",
        }}
      >
        {activeWords.map((w, idx) => (
          <span
            key={idx}
            style={{
              color: idx === activeIdx ? "#ffd700" : activeColor,
              display: "inline-block",
              transform: idx === activeIdx ? "scale(1.08)" : "scale(1)",
              marginRight: idx < activeWords.length - 1 ? 10 : 0,
            }}
          >
            {w}
          </span>
        ))}
      </div>
    </div>
  );
};
