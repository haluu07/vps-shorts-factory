import React from "react";
import { AbsoluteFill, spring } from "remotion";
import type { MemeIntercutSpec } from "../types";

export interface MemeIntercutOverlayProps {
  spec: MemeIntercutSpec;
  localFrame: number;
  startFrame: number;
  fps: number;
  isVertical: boolean;
  hasPhotoCard: boolean;
  photoPos?: string;
  hasLiveChat?: boolean;
}

/**
 * Punchy "7-Second Comedy Roast / Meme Intercut" Card with animated rolling counter
 * and subtle comic corner speed-lines burst.
 */
export const MemeIntercutOverlay: React.FC<MemeIntercutOverlayProps> = ({
  spec,
  localFrame,
  startFrame,
  fps,
  isVertical,
  hasPhotoCard,
  photoPos,
  hasLiveChat = false,
}) => {
  const delayFrames = startFrame + Math.round((spec.delay_sec ?? 0.08) * fps);
  const rel = localFrame - delayFrames;
  if (rel < 0) return null;

  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 11, stiffness: 220, mass: 0.65 },
  });

  const accent = spec.accent || "red";
  const borderCol = accent === "purple" ? "#c77dff" : accent === "yellow" ? "#ffd166" : "#ff4d5a";
  const tagBg = accent === "purple" ? "#7b2cbf" : accent === "yellow" ? "#ffd166" : "#e63946";
  const tagFg = accent === "yellow" ? "#1e1613" : "#fffdf8";

  // Rolling counter animation (0.85s snappy ease-out)
  const hasCounter = spec.counter_to !== undefined;
  const countFrom = spec.counter_from ?? 0;
  const countTo = spec.counter_to ?? 0;
  const countU = Math.min(1, Math.max(0, rel / Math.max(1, Math.round(0.85 * fps))));
  const countVal = Math.round(countFrom + (countTo - countFrom) * Math.pow(countU, 0.65));

  // Subtle initial comic jitter
  const jitterX = spec.shake && rel < 16 ? Math.sin(rel * 2.8) * 6 * (1 - rel / 16) : 0;
  const jitterRot = spec.shake && rel < 16 ? Math.cos(rel * 3.1) * 1.8 * (1 - rel / 16) : 0;

  // Non-overlapping placement (in 16:9 opposite Live Chat or Polaroid!)
  const alignStyle: React.CSSProperties = isVertical
    ? {
        left: "8%",
        right: "8%",
        top: hasPhotoCard ? "46.2%" : "16%",
        display: "flex",
        justifyContent: "center",
      }
    : photoPos === "right" || hasLiveChat
      ? { left: "3.2%", top: "11%" }
      : { right: "3.2%", top: "6.5%" };

  const burstAlpha = rel < 20 ? (1 - rel / 20) * 0.2 : 0;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 46 }}>
      {/* Subtle corner comic speed-lines burst on entrance */}
      {burstAlpha > 0.01 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(circle at 50% 50%, transparent 56%, ${borderCol} 100%)`,
            opacity: burstAlpha,
          }}
        />
      )}

      <div
        style={{
          position: "absolute",
          ...alignStyle,
          transform: `translate(${jitterX.toFixed(1)}px, ${((1 - pop) * -26).toFixed(1)}px) scale(${(0.72 + 0.28 * pop).toFixed(3)}) rotate(${(-1.8 + jitterRot).toFixed(2)}deg)`,
          opacity: Math.min(1, pop * 1.5),
          maxWidth: isVertical ? "none" : 460,
        }}
      >
        <div
          style={{
            background: "#17131c",
            border: `4.5px solid ${borderCol}`,
            borderRadius: 16,
            padding: isVertical ? "14px 26px 16px 26px" : "13px 22px 15px 22px",
            boxShadow: `8px 8px 0px #0b080e, 0 0 24px ${borderCol}55`,
            textAlign: "center",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
          }}
        >
          {/* Eyebrow Roast Tag */}
          <div
            style={{
              padding: "4px 14px",
              borderRadius: 999,
              background: tagBg,
              color: tagFg,
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: isVertical ? 17 : 15,
              letterSpacing: 1.0,
              textTransform: "uppercase",
            }}
          >
            {spec.tag || "⚡ GÓC BÓC PHỐT"}
          </div>

          {/* Roast Headline */}
          <div
            style={{
              color: "#fff8eb",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: isVertical ? 26 : 24,
              letterSpacing: 0.4,
              lineHeight: 1.15,
            }}
          >
            {spec.headline}
          </div>

          {/* Rolling Numeric Counter */}
          {hasCounter && (
            <div
              style={{
                color: borderCol,
                fontFamily: '"Consolas", "Segoe UI", sans-serif',
                fontWeight: 900,
                fontSize: isVertical ? 52 : 48,
                lineHeight: 1.0,
                letterSpacing: 1.2,
                fontVariantNumeric: "tabular-nums",
                textShadow: `0 0 14px ${borderCol}66`,
                marginTop: 2,
              }}
            >
              {countVal}
              {spec.counter_suffix || ""}
            </div>
          )}
        </div>
      </div>
    </AbsoluteFill>
  );
};
