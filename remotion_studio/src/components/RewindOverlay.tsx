import React from "react";
import { AbsoluteFill } from "remotion";
import type { RewindFxSpec } from "../types";

export interface RewindOverlayProps {
  spec: RewindFxSpec;
  localFrame: number;
  fps: number;
  isVertical: boolean;
}

/**
 * Retro VHS / Cassette REWIND overlay:
 * - Rolling year odometer (e.g., 2025 -> 2016) with fast-rewind easing
 * - Subtle CRT scanlines + horizontal tracking glitch bars during rewind
 * - Clean crimson/gold "◀◀ REW 8X" banner positioned safely above characters
 */
export const RewindOverlay: React.FC<RewindOverlayProps> = ({ spec, localFrame, fps, isVertical }) => {
  const durFrames = Math.max(12, Math.round((spec.duration_sec ?? 2.0) * fps));
  const u = Math.min(1, Math.max(0, localFrame / durFrames));
  const eased = 1 - Math.pow(1 - u, 2.2);
  const curYear = Math.round(spec.from_year + (spec.to_year - spec.from_year) * eased);

  // Fade out main HUD smoothly after year locks in
  const postFrames = localFrame - durFrames;
  const hudOpacity =
    u < 1
      ? Math.min(1, localFrame / 4)
      : postFrames < 28
        ? Math.max(0, 1 - postFrames / 28)
        : 0;

  if (hudOpacity <= 0.01) return null;

  const isRewinding = u < 0.98;
  const spinDeg = (localFrame * -24) % 360;
  const pulse = Math.sin(localFrame * 0.7) > 0 ? 1 : 0.45;
  const glitchFlash = isRewinding && localFrame % 5 === 0 ? 0.22 : 0.09;

  // Deterministic tracking glitch bars during rewind
  const bar1Y = ((localFrame * 57) % 88) + 6;
  const bar2Y = ((localFrame * 83 + 31) % 84) + 8;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 52, overflow: "hidden" }}>
      {/* Subtle VHS CRT scanlines */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(0deg, rgba(0,0,0,0.16) 0px, rgba(0,0,0,0.16) 2px, transparent 2px, transparent 6px)",
          opacity: hudOpacity * (isRewinding ? 0.85 : 0.3),
        }}
      />

      {/* Horizontal VHS tracking glitch bars */}
      {isRewinding && (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${bar1Y}%`,
              height: isVertical ? 16 : 12,
              background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.42), rgba(114,239,221,0.3), transparent)",
              opacity: hudOpacity * (0.45 + glitchFlash),
            }}
          />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: `${bar2Y}%`,
              height: 6,
              background: "linear-gradient(90deg, transparent, rgba(255,209,102,0.5), rgba(230,57,70,0.35), transparent)",
              opacity: hudOpacity * 0.65,
            }}
          />
        </>
      )}

      {/* Brief lock-in white flash at target year */}
      {postFrames >= 0 && postFrames < 6 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "#fffdf5",
            opacity: (1 - postFrames / 6) * 0.28,
          }}
        />
      )}

      {/* Sleek Retro VCR HUD Banner */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: isVertical ? "15.5%" : "11%",
          transform: `translateX(-50%) scale(${(0.94 + 0.06 * Math.min(1, localFrame / 6)).toFixed(3)})`,
          opacity: hudOpacity,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: isVertical ? 10 : 8,
        }}
      >
        {/* Top Mode Pill */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            padding: isVertical ? "8px 24px" : "8px 28px",
            borderRadius: 12,
            background: "rgba(18, 12, 18, 0.90)",
            border: "3.5px solid #ffd166",
            boxShadow: "0 10px 28px rgba(0,0,0,0.48)",
          }}
        >
          {/* Mini spinning tape reel */}
          <div
            style={{
              width: isVertical ? 24 : 26,
              height: isVertical ? 24 : 26,
              borderRadius: "50%",
              border: "3px dashed #ffd166",
              transform: `rotate(${spinDeg}deg)`,
              flexShrink: 0,
            }}
          />
          <span
            style={{
              color: "#ff4d5a",
              fontFamily: '"Consolas", "Courier New", monospace',
              fontWeight: 900,
              fontSize: isVertical ? 24 : 26,
              letterSpacing: 1.5,
              opacity: isRewinding ? pulse : 1,
            }}
          >
            {isRewinding ? "◀◀ REW 8X" : "● PLAY"}
          </span>
          <div
            style={{
              width: isVertical ? 24 : 26,
              height: isVertical ? 24 : 26,
              borderRadius: "50%",
              border: "3px dashed #ffd166",
              transform: `rotate(${spinDeg}deg)`,
              flexShrink: 0,
            }}
          />
        </div>

        {/* Rolling Year Odometer */}
        <div
          style={{
            padding: isVertical ? "10px 34px" : "10px 42px",
            borderRadius: 16,
            background: "rgba(16, 12, 16, 0.92)",
            border: "4.5px solid #ff4d5a",
            color: "#fff8eb",
            fontFamily: '"Consolas", "Courier New", monospace',
            fontWeight: 900,
            fontSize: isVertical ? 76 : 84,
            lineHeight: 1.0,
            letterSpacing: 6,
            fontVariantNumeric: "tabular-nums",
            textShadow: "0 0 22px rgba(255, 77, 90, 0.65)",
            boxShadow: "7px 7px 0px #1e1613",
          }}
        >
          {curYear}
        </div>

        {/* Sub Label */}
        <div
          style={{
            padding: "5px 18px",
            borderRadius: 999,
            background: "rgba(255, 209, 102, 0.95)",
            border: "3px solid #1e1613",
            color: "#1e1613",
            fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
            fontWeight: 900,
            fontSize: isVertical ? 19 : 20,
            letterSpacing: 0.8,
            whiteSpace: "nowrap",
          }}
        >
          {spec.label || "TUA NGƯỢC VỀ NƠI BẮT ĐẦU"}
        </div>
      </div>
    </AbsoluteFill>
  );
};
