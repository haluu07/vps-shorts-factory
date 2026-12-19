import React from "react";
import { Img, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CharacterDef } from "../types";

export interface StreamerChibiSpriteProps {
  charId: string;
  charDef: CharacterDef;
  spriteSrc: string;
  xPx: number;
  footYPx: number;
  heightPx: number;
  facing?: number;
  action?: string;
  mouthOpen?: number;
  isSpeaking?: boolean;
  speakerBadgeColor?: string;
  phase?: number;
  actionFrame?: number;
  dimmed?: boolean;
  stickerOutline?: boolean;
}

/**
 * Animated 2D transparent-RGBA Chibi sprite puppet anchored cleanly by its shoe soles.
 * NEVER horizontally flips sprites when `no_flip !== false` so moles (Độ Mixi, Nhism),
 * "REFUND" crests, and "EVISU" lettering remain 100% accurate at all times.
 */
export const StreamerChibiSprite: React.FC<StreamerChibiSpriteProps> = ({
  charDef,
  spriteSrc,
  xPx,
  footYPx,
  heightPx,
  facing = 1,
  action = "idle",
  mouthOpen = 0,
  isSpeaking = false,
  speakerBadgeColor = "#ffd166",
  phase = 0,
  actionFrame = 0,
  dimmed = false,
  stickerOutline = true,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Gentle organic breathing
  const breath = Math.sin(t * 2.5 + phase);
  let scaleX = 1 + breath * 0.014;
  let scaleY = 1 - breath * 0.014;
  let offsetX = 0;
  let offsetY = 0;
  let rotDeg = 0;

  // Subtle facing lean (NEVER mirror-flip unless explicitly allowed!)
  const leanToward = facing < 0 ? -1.4 : 1.4;
  const allowFlip = charDef.no_flip === false;
  const flipScaleX = allowFlip && facing < 0 ? -1 : 1;

  // Action choreography
  if (action === "walk") {
    const w = t * 9.5 + phase;
    const bounce = Math.abs(Math.sin(w));
    offsetY -= bounce * 18;
    rotDeg += Math.sin(w) * 3.8;
    scaleX *= 1 + (1 - bounce) * 0.025;
    scaleY *= 1 - (1 - bounce) * 0.025;
  } else if (action === "enter_left") {
    const sp = spring({
      frame: Math.max(0, actionFrame),
      fps,
      config: { damping: 14, stiffness: 120, mass: 0.85 },
    });
    offsetX -= (1 - sp) * 280;
    rotDeg += (1 - sp) * -8;
  } else if (action === "enter_right") {
    const sp = spring({
      frame: Math.max(0, actionFrame),
      fps,
      config: { damping: 14, stiffness: 120, mass: 0.85 },
    });
    offsetX += (1 - sp) * 280;
    rotDeg += (1 - sp) * 8;
  } else if (action === "celebrate") {
    const j = Math.abs(Math.sin(t * 6.4 + phase));
    offsetY -= j * 30;
    rotDeg += Math.sin(t * 6.4 + phase) * 4.5;
    scaleX *= 1 + (1 - j) * 0.04;
    scaleY *= 1 - (1 - j) * 0.035;
  } else if (action === "laugh_shake") {
    const laugh = Math.sin(t * 22 + phase);
    offsetX += laugh * 4.5;
    offsetY -= Math.abs(Math.sin(t * 11 + phase)) * 10;
    rotDeg += Math.sin(t * 11 + phase) * 3.2;
    scaleY *= 0.985 + Math.abs(laugh) * 0.02;
  } else if (action === "bow_thanks") {
    const bow = 0.5 + 0.5 * Math.sin(t * 1.9 + phase);
    rotDeg += leanToward * 2.2 * bow;
    offsetY += bow * 6;
  } else {
    rotDeg += breath * 0.7;
  }

  // Speaking energy boost (RMS lip-sync curve drives expressive bounce & subtle tilt)
  const speakAmt = isSpeaking ? Math.max(0.25, mouthOpen) : 0;
  if (isSpeaking) {
    offsetY -= Math.abs(Math.sin(t * 12.5 + phase)) * 8.5 * speakAmt;
    rotDeg += Math.sin(t * 8.2 + phase) * 1.9 * speakAmt + leanToward * 0.8;
    scaleX *= 1 + speakAmt * 0.022;
    scaleY *= 1 + speakAmt * 0.028;
  }

  // Ground contact shadow shrinks subtly when actor jumps/bounces
  const liftNorm = Math.max(0, Math.min(1, -offsetY / 45));
  const shadowW = heightPx * 0.44 * (1 - liftNorm * 0.25);
  const shadowH = heightPx * 0.055 * (1 - liftNorm * 0.22);
  const shadowOpacity = (dimmed ? 0.22 : 0.34) * (1 - liftNorm * 0.32);

  const brightness = dimmed ? 0.88 : isSpeaking ? 1.04 : 0.99;
  const stickerRing = stickerOutline
    ? "drop-shadow(3px 0 0 #ffffff) drop-shadow(-3px 0 0 #ffffff) drop-shadow(0 3px 0 #ffffff) drop-shadow(0 -3px 0 #ffffff) drop-shadow(2px 2px 0 #ffffff) drop-shadow(-2px -2px 0 #ffffff) drop-shadow(2px -2px 0 #ffffff) drop-shadow(-2px 2px 0 #ffffff) "
    : "";
  const imgDropShadow = isSpeaking
    ? `${stickerRing}drop-shadow(0 0 12px ${speakerBadgeColor}aa) drop-shadow(0 8px 14px rgba(0,0,0,0.34))`
    : `${stickerRing}drop-shadow(0 8px 12px rgba(0,0,0,0.28))`;

  const showNameBadge = isSpeaking && Boolean(charDef.name);

  return (
    <div
      style={{
        position: "absolute",
        left: xPx + offsetX,
        top: footYPx,
        width: 0,
        height: 0,
        pointerEvents: "none",
        zIndex: isSpeaking ? 40 : 20,
      }}
    >
      {/* Dynamic ground contact shadow */}
      <div
        style={{
          position: "absolute",
          left: -shadowW / 2,
          top: -shadowH / 2 + 2,
          width: shadowW,
          height: shadowH,
          borderRadius: "50%",
          background: `rgba(12, 10, 14, ${shadowOpacity.toFixed(3)})`,
          filter: "blur(3px)",
        }}
      />

      {/* Sprite container anchored bottom-center at exact shoe sole */}
      <div
        style={{
          position: "absolute",
          left: -heightPx * 0.62,
          bottom: -offsetY,
          width: heightPx * 1.24,
          height: heightPx,
          display: "flex",
          justifyContent: "center",
          alignItems: "flex-end",
          transformOrigin: "50% 100%",
          transform: `rotate(${rotDeg.toFixed(2)}deg) scale(${(scaleX * flipScaleX).toFixed(3)}, ${scaleY.toFixed(3)})`,
          filter: `brightness(${brightness}) ${imgDropShadow}`,
        }}
      >
        <Img
          src={staticFile(spriteSrc)}
          style={{
            height: "100%",
            width: "auto",
            objectFit: "contain",
            display: "block",
          }}
        />
      </div>

      {/* Subtle crisp floating speaker name pill when speaking */}
      {showNameBadge && (
        <div
          style={{
            position: "absolute",
            left: -130,
            top: -heightPx - 46 + offsetY,
            width: 260,
            display: "flex",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              padding: "4px 14px",
              borderRadius: 999,
              background: "rgba(18, 16, 22, 0.88)",
              border: `2.5px solid ${speakerBadgeColor}`,
              color: "#fffdf5",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 800,
              fontSize: 18,
              letterSpacing: 0.4,
              whiteSpace: "nowrap",
              boxShadow: "0 6px 14px rgba(0,0,0,0.45)",
            }}
          >
            {charDef.name}
          </div>
        </div>
      )}
    </div>
  );
};
