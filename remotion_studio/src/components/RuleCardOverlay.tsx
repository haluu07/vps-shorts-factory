import React from "react";

export interface RuleCardSpec {
  number?: number;
  kind?: "rule" | "violation";
  title?: string;
  text?: string;
}

const RC_SLAM = 0.3;
const RC_BIG_UNTIL = 2.6;
const RC_COLLAPSE = 0.55;

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const easeOut = (x: number) => {
  const k = 1 - clamp01(x);
  return 1 - k * k * k;
};

export function ruleCardShake(tSec: number, rc: RuleCardSpec) {
  const k = tSec - RC_SLAM;
  if (k < 0 || k > 0.55) return { x: 0, y: 0 };
  const amp = (1 - k / 0.55) * (rc.kind === "violation" ? 1.35 : 1.0);
  return { x: Math.sin(tSec * 95) * 60 * amp, y: Math.cos(tSec * 110) * 11 * amp };
}

const FONT = '"Segoe UI", "Noto Sans", "DejaVu Sans", sans-serif';

export const RuleCardOverlay: React.FC<{ rc: RuleCardSpec; W: number; H: number; tSec: number }> = ({ rc, W, H, tSec }) => {
  if (tSec < 0) return null;
  const isVertical = H > W;
  const sc = isVertical ? (W * 0.92) / 1380 : W / 1920;
  const violation = rc.kind === "violation";
  const bigUntil = violation ? RC_BIG_UNTIL - 0.5 : RC_BIG_UNTIL;

  const dimIn = clamp01(tSec / RC_SLAM);
  const dimOut = 1 - clamp01((tSec - bigUntil) / RC_COLLAPSE);
  const dim = 0.66 * dimIn * dimOut;
  const redA = (0.2 + 0.14 * Math.abs(Math.sin(tSec * 3.6))) * dimIn;
  const fk = (tSec - RC_SLAM) / 0.16;
  const flash = fk >= 0 && fk < 1 ? (violation ? 0.55 : 0.5) * (1 - fk) : 0;

  const appear = clamp01((tSec - RC_SLAM) / 0.2);
  const collapse = easeOut((tSec - bigUntil) / RC_COLLAPSE);
  const slamScale = 2.7 - 1.7 * easeOut(appear);
  const collapsedScale = isVertical ? 0.72 : 0.46;
  const s = (1 + (collapsedScale - 1) * collapse) * (collapse > 0 ? 1 : slamScale);
  const bigCy = isVertical ? H * 0.44 : H * 0.4;
  const topCy = isVertical ? H * 0.10 : H * 0.105;
  const cy = bigCy + (topCy - bigCy) * collapse;

  const title = rc.title || (violation ? `PHÁ QUY TẮC SỐ ${rc.number ?? ""}` : `QUY TẮC SỐ ${rc.number ?? ""}`);
  const full = (rc.text || "").toUpperCase();
  const typed = Math.floor(Math.max(0, tSec - (RC_SLAM + 0.45)) * 42);
  const shown = full.slice(0, typed);

  const pw = 1380 * sc;
  const ph = (isVertical ? 410 : 330) * sc;
  const pulse = 0.55 + 0.45 * Math.abs(Math.sin(tSec * 3.6));
  const flick = violation && Math.sin(tSec * 40) > 0.55 ? 0.82 : 1;
  const slide = easeOut((tSec - RC_SLAM) / 0.35);
  const hz = isVertical ? H * 0.032 : H * 0.05;
  const hazardBg =
    "repeating-linear-gradient(115deg, #e8b020 0px, #e8b020 26px, #14100a 26px, #14100a 52px)";

  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: 0, background: `rgba(4,2,4,${dim.toFixed(3)})` }} />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at center, rgba(120,0,0,0) 40%, rgba(150,6,8,${redA.toFixed(3)}) 100%)`,
        }}
      />
      {flash > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: violation ? `rgba(255,40,30,${flash.toFixed(3)})` : `rgba(255,235,225,${flash.toFixed(3)})`,
          }}
        />
      )}
      {tSec >= RC_SLAM && collapse < 1 && (
        <>
          <div
            style={{
              position: "absolute",
              left: (1 - slide) * -W,
              top: bigCy - ph * 0.58 - hz,
              width: W,
              height: hz,
              background: hazardBg,
              opacity: appear * (1 - collapse),
            }}
          />
          <div
            style={{
              position: "absolute",
              left: (1 - slide) * W,
              top: bigCy + ph * 0.58,
              width: W,
              height: hz,
              background: hazardBg,
              opacity: appear * (1 - collapse),
            }}
          />
        </>
      )}
      {tSec >= RC_SLAM && (
        <div
          style={{
            position: "absolute",
            left: W / 2 - pw / 2,
            top: cy - ph / 2,
            width: pw,
            height: ph,
            transform: `scale(${s})`,
            transformOrigin: "center center",
            opacity: appear * flick,
            background: violation ? "#7a0a0e" : "#120a0c",
            border: `${9 * sc}px solid rgba(255,52,46,${pulse.toFixed(2)})`,
            boxShadow: `0 0 ${36 * sc}px ${violation ? "rgba(255,30,30,0.9)" : "rgba(200,20,20,0.7)"}`,
            boxSizing: "border-box",
            fontFamily: FONT,
          }}
        >
          <div style={{ position: "absolute", inset: 16 * sc, border: `${3 * sc}px solid rgba(255,240,230,0.85)` }} />
          <svg width={140 * sc} height={140 * sc} style={{ position: "absolute", left: 50 * sc, top: 30 * sc }}>
            <circle cx={70 * sc} cy={70 * sc} r={64 * sc} fill="none" stroke={violation ? "#ffd0cc" : "#ff3b30"} strokeWidth={14 * sc} />
            <line x1={70 * sc - 46 * sc} y1={70 * sc - 46 * sc} x2={70 * sc + 46 * sc} y2={70 * sc + 46 * sc} stroke={violation ? "#ffd0cc" : "#ff3b30"} strokeWidth={14 * sc} />
          </svg>
          <div
            style={{
              position: "absolute",
              left: 220 * sc,
              top: 36 * sc,
              fontWeight: 900,
              fontSize: 100 * sc,
              color: violation ? "#fff2ee" : "#ffcf3a",
              whiteSpace: "nowrap",
            }}
          >
            {title}
          </div>
          <div
            style={{
              position: "absolute",
              left: 60 * sc,
              right: 60 * sc,
              top: 170 * sc,
              fontWeight: 800,
              fontSize: 50 * sc,
              lineHeight: `${62 * sc}px`,
              color: "#fbf6ee",
            }}
          >
            {shown}
          </div>
        </div>
      )}
    </div>
  );
};
