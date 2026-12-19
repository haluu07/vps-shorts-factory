import React from "react";
import { Img, spring, staticFile, useVideoConfig } from "remotion";
import type { PhotoCardSpec } from "../types";

export interface PhotoCardOverlayProps {
  card: PhotoCardSpec;
  localFrame: number;
  startFrame?: number;
  sceneDurationFrames: number;
}

/**
 * Polaroid / Scrapbook real-event photo card overlay with translucent masking tape,
 * spring pop-in entrance, subtle Ken Burns zoom, crisp Vietnamese caption, and year badge.
 */
export const PhotoCardOverlay: React.FC<PhotoCardOverlayProps> = ({
  card,
  localFrame,
  startFrame = 0,
  sceneDurationFrames,
}) => {
  const { width, height, fps } = useVideoConfig();
  const isVertical = height > width;
  const delayFrames = startFrame + Math.round((card.delay_sec ?? 0.35) * fps);
  const rel = localFrame - delayFrames;
  if (rel < 0) return null;

  const pop = spring({
    frame: rel,
    fps,
    config: { damping: 13, stiffness: 155, mass: 0.78 },
  });

  const pos = card.position || "right";
  const rot = isVertical
    ? Math.max(-1.4, Math.min(1.4, card.rotate_deg ?? -0.8))
    : (card.rotate_deg ?? (pos === "left" ? -2.2 : pos === "right" ? 2.2 : -0.8));

  const boxStyle: React.CSSProperties = isVertical
    ? { left: "11%", top: "14.5%", width: "78%" }
    : pos === "left"
      ? { left: "4.5%", top: "13%", width: "37.5%" }
      : pos === "center"
        ? { left: "26.5%", top: "10.5%", width: "47%" }
        : { left: "58%", top: "13%", width: "37.5%" };

  const progress = Math.min(1, Math.max(0, rel / Math.max(1, sceneDurationFrames - delayFrames)));
  const kbScale = 1.0 + progress * 0.065;
  const slideX = isVertical ? 0 : pos === "left" ? -70 * (1 - pop) : pos === "right" ? 70 * (1 - pop) : 0;
  const slideY = isVertical ? 36 * (1 - pop) : pos === "center" ? 50 * (1 - pop) : 24 * (1 - pop);

  return (
    <div
      style={{
        position: "absolute",
        ...boxStyle,
        transform: `translate(${slideX.toFixed(1)}px, ${slideY.toFixed(1)}px) rotate(${(rot + (1 - pop) * (pos === "left" ? -4 : 4)).toFixed(2)}deg) scale(${(0.86 + 0.14 * pop).toFixed(3)})`,
        opacity: Math.min(1, pop * 1.45),
        pointerEvents: "none",
        zIndex: 35,
      }}
    >
      {/* Translucent kraft masking tape strip pinned at top */}
      <div
        style={{
          position: "absolute",
          top: -17,
          left: "50%",
          width: 146,
          height: 36,
          marginLeft: -73,
          background: "rgba(244, 224, 174, 0.82)",
          border: "1.5px solid rgba(190, 165, 110, 0.45)",
          transform: `rotate(${pos === "left" ? 3.2 : -2.8}deg)`,
          boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
          zIndex: 3,
        }}
      />

      {/* Crisp Polaroid Card Frame */}
      <div
        style={{
          background: "#fffdf8",
          padding: isVertical ? "14px 14px 16px 14px" : "16px 16px 18px 16px",
          borderRadius: 6,
          border: "2px solid rgba(40, 32, 26, 0.14)",
          boxShadow: "0 24px 54px rgba(0, 0, 0, 0.48), 0 4px 14px rgba(0, 0, 0, 0.28)",
          position: "relative",
        }}
      >
        {/* Clipped 16:9 photo window with gentle Ken Burns motion */}
        <div
          style={{
            width: "100%",
            aspectRatio: "16 / 9",
            overflow: "hidden",
            borderRadius: 3,
            background: "#1a1718",
            position: "relative",
          }}
        >
          <Img
            src={staticFile(card.src)}
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transform: `scale(${kbScale.toFixed(4)})`,
              transformOrigin: "center center",
              display: "block",
            }}
          />
          {card.year && (
            <div
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                padding: "4px 12px",
                borderRadius: 6,
                background: "rgba(165, 21, 24, 0.94)",
                border: "2px solid #fffdf8",
                color: "#fffdf8",
                fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                fontWeight: 900,
                fontSize: 18,
                letterSpacing: 0.8,
                boxShadow: "0 4px 10px rgba(0,0,0,0.38)",
              }}
            >
              {card.year}
            </div>
          )}
        </div>

        {/* Polaroid bottom caption */}
        <div
          style={{
            marginTop: 12,
            textAlign: "center",
            fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: isVertical ? 24 : pos === "center" ? 23 : 20,
            color: "#221c18",
            lineHeight: 1.28,
            paddingLeft: 8,
            paddingRight: 8,
          }}
        >
          {card.caption}
        </div>
      </div>
    </div>
  );
};
