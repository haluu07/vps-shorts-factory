import React from "react";
import { spring, useVideoConfig } from "remotion";
import type { LiveChatSpec } from "../types";

export interface LiveChatOverlayProps {
  spec: LiveChatSpec;
  localFrame: number;
  isVertical: boolean;
  hasPhotoCard: boolean;
  isGamingHouse?: boolean;
  suppressed?: boolean;
}

const BADGE_STYLE: Record<string, { bg: string; fg: string; label: string }> = {
  BOTOC: { bg: "#e63946", fg: "#fffdf8", label: "BỘ TỘC" },
  FAN: { bg: "#ffd166", fg: "#1e1613", label: "FAN" },
  MOD: { bg: "#06d6a0", fg: "#10211c", label: "MOD" },
  VIP: { bg: "#c77dff", fg: "#1e102b", label: "VIP" },
};

/**
 * Animated YouTube / Nimo Live Chat Easter Egg Overlay.
 * Auto-adapts to 16:9 side panel and 9:16 top/ticker bar with ZERO character/logo overlap!
 */
export const LiveChatOverlay: React.FC<LiveChatOverlayProps> = ({
  spec,
  localFrame,
  isVertical,
  hasPhotoCard,
  isGamingHouse = false,
  suppressed = false,
}) => {
  const { fps } = useVideoConfig();
  if (suppressed) return null;
  const msgs = spec.messages || [];
  if (msgs.length === 0) return null;

  const tSec = localFrame / fps;
  const visibleEntries = msgs
    .map((m, idx) => ({ m, idx, startSec: m.delay_sec ?? 0.4 + idx * 1.15 }))
    .filter((entry) => tSec >= entry.startSec);

  if (visibleEntries.length === 0) return null;

  const maxRows = isVertical
    ? hasPhotoCard || isGamingHouse
      ? 2
      : 3
    : spec.position === "left" && hasPhotoCard
      ? 3
      : 4;

  const shown = visibleEntries.slice(-maxRows);
  const pulse = Math.sin(localFrame * 0.25) > -0.2 ? 1 : 0.35;

  // Safe non-overlapping placement across both 16:9 and native 9:16!
  const boxStyle: React.CSSProperties = isVertical
    ? hasPhotoCard
      ? { left: "9%", right: "9%", top: "44.2%" }
      : isGamingHouse
        ? { left: "8%", right: "8%", top: "14.2%" }
        : { left: "9%", right: "9%", top: "15.5%" }
    : spec.position === "left"
      ? { left: "2.6%", top: "12.5%", width: 396 }
      : { right: "2.6%", top: "12.5%", width: 396 };

  const compact = isVertical && (hasPhotoCard || isGamingHouse);

  return (
    <div
      style={{
        position: "absolute",
        ...boxStyle,
        pointerEvents: "none",
        zIndex: 38,
        borderRadius: 14,
        background: "rgba(14, 16, 24, 0.86)",
        border: "2.5px solid rgba(255, 209, 102, 0.58)",
        boxShadow: "0 14px 34px rgba(0, 0, 0, 0.46)",
        overflow: "hidden",
        backdropFilter: "blur(6px)",
      }}
    >
      {/* Header Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: compact ? "6px 14px" : "8px 14px",
          background: "rgba(28, 32, 46, 0.96)",
          borderBottom: "1.5px solid rgba(255, 255, 255, 0.12)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              background: "#ff3b4d",
              opacity: pulse,
              boxShadow: "0 0 8px #ff3b4d",
            }}
          />
          <span
            style={{
              color: "#fff8eb",
              fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
              fontWeight: 900,
              fontSize: compact ? 15 : 16,
              letterSpacing: 0.6,
            }}
          >
            {spec.title || "LIVE CHAT • BỘ TỘC"}
          </span>
        </div>
        <span
          style={{
            color: "#ffd166",
            fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
            fontWeight: 800,
            fontSize: compact ? 14 : 15,
          }}
        >
          👁 {spec.viewers || "38.6K"}
        </span>
      </div>

      {/* Chat Messages Feed */}
      <div
        style={{
          padding: compact ? "6px 12px 8px 12px" : "10px 12px 11px 12px",
          display: "flex",
          flexDirection: "column",
          gap: compact ? 5 : 8,
        }}
      >
        {shown.map(({ m, idx, startSec }) => {
          const sp = spring({
            frame: Math.max(0, localFrame - Math.round(startSec * fps)),
            fps,
            config: { damping: 16, stiffness: 185, mass: 0.7 },
          });
          const badge = BADGE_STYLE[m.badge || "FAN"] || BADGE_STYLE.FAN;
          return (
            <div
              key={`${idx}-${m.user}`}
              style={{
                display: "flex",
                alignItems: "baseline",
                gap: 7,
                transform: `translateY(${((1 - sp) * 14).toFixed(1)}px)`,
                opacity: Math.min(1, sp * 1.4),
                fontFamily: '"Segoe UI", "Noto Sans", sans-serif',
                fontSize: compact ? 18 : isVertical ? 20 : 17.5,
                lineHeight: 1.24,
              }}
            >
              <span
                style={{
                  background: badge.bg,
                  color: badge.fg,
                  fontWeight: 900,
                  fontSize: compact ? 11 : 12,
                  padding: "2px 6px",
                  borderRadius: 4,
                  letterSpacing: 0.4,
                  flexShrink: 0,
                  transform: "translateY(-1px)",
                }}
              >
                {badge.label}
              </span>
              <div style={{ minWidth: 0, color: "#f8fafc", fontWeight: 600 }}>
                <span style={{ color: m.color || "#ffd166", fontWeight: 900, marginRight: 6 }}>
                  {m.user}
                </span>
                <span>{m.text}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
