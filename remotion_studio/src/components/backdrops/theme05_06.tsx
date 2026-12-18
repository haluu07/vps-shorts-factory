import React from "react";
import {
  ClueCard,
  FONT,
  HangingFixtureSvg,
  RainPuddleSvg,
  SignBox,
  TexturedInteriorShell,
  ThemedDoorwaySvg,
  WindowPortal,
  WindowRainStreaks,
  type ThemeBackdropProps,
} from "./shared";

export const PoolTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#0a1922" />
      <rect x={W * 0.14} y={horY - 156} width={W * 0.72} height={156} fill="#0f232e" stroke="#061016" strokeWidth={3} />
      <rect x={W * 0.20} y={horY - 118} width={W * 0.60} height={74} fill="#143c4d" />
      <rect x={W * 0.20} y={horY - 40} width={W * 0.60} height={40} fill="#14647a" />
      <rect x={W * 0.20} y={horY - 42} width={W * 0.60} height={5} fill="#6ce6fa" />
      {[0, 1, 2, 3, 4].map((i) => (
        <rect key={i} x={W * (0.26 + i * 0.11)} y={horY - 26} width={44} height={7} fill={i % 2 === 0 ? "#e0463c" : "#eef6fa"} />
      ))}
      <rect x={W * 0.46} y={horY - 144} width={78} height={22} fill="#b82c26" />
    </g>
  );
};

export const CinemaTitleSkyline: React.FC<{ W: number; H: number }> = ({ W, H }) => {
  const horY = H * 0.7;
  return (
    <g>
      <rect x={-40} y={horY} width={W + 80} height={H - horY + 40} fill="#140b10" />
      <rect x={W * 0.22} y={horY - 184} width={W * 0.56} height={184} fill="#1f1218" stroke="#0c0608" strokeWidth={3} />
      <rect x={W * 0.26} y={horY - 134} width={W * 0.48} height={42} fill="#deb04c" stroke="#160a0c" strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <circle key={i} cx={W * (0.28 + i * 0.062)} cy={horY - 138} r={4} fill="#fff0b8" />
      ))}
      <rect x={W * 0.42} y={horY - 76} width={W * 0.16} height={76} fill="#7e1c24" stroke="#120608" strokeWidth={3} />
      <rect x={W * 0.29} y={horY - 70} width={54} height={56} fill="#3c1820" stroke="#c89a42" strokeWidth={2} />
      <rect x={W * 0.66} y={horY - 70} width={54} height={56} fill="#3c1820" stroke="#c89a42" strokeWidth={2} />
    </g>
  );
};

export const NightPoolBackdrop: React.FC<ThemeBackdropProps> = ({
  scene,
  W,
  H,
  camX,
  p,
  t,
  crimson,
  clue,
  isDawn,
  knockShake,
  windowRect,
  renderWindowActors,
  renderDoorActors,
}) => {
  const env = scene.environment;
  const dx = W * 0.6 - camX * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;

  if (env === "pool_rainy_entrance") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill="url(#skyNight)" />
        <rect x={-160} y={H * 0.68} width={W + 320} height={H * 0.38} fill="#12212a" />
        {/* Natatorium exterior building with glowing teal glass atrium */}
        <rect x={W * 0.10 - camX * 0.4} y={H * 0.14} width={W * 0.80} height={H * 0.56} fill="#142935" stroke="#08131a" strokeWidth={4} />
        {[0.14, 0.30, 0.66, 0.82].map((xr, i) => (
          <rect key={i} x={W * xr - camX * 0.4} y={H * 0.28} width={W * 0.10} height={H * 0.26} fill="#1f647a" stroke="#0b1d26" strokeWidth={3.5} />
        ))}
        {/* Wide entrance double doors + metal turnstiles */}
        <rect x={W * 0.43 - camX * 0.4} y={H * 0.32} width={W * 0.18} height={H * 0.38} fill="#123a4a" stroke="#08141c" strokeWidth={4} />
        <line x1={W * 0.52 - camX * 0.4} y1={H * 0.32} x2={W * 0.52 - camX * 0.4} y2={H * 0.70} stroke="#08141c" strokeWidth={4} />
        <SignBox x={W * 0.27 - camX * 0.4} y={H * 0.16} w={450} h={48} text="HỒ BƠI TRONG NHÀ · ĐÓNG CỬA 23H" bg="#0f3242" fg="#8cf4ff" fs={18} border="#38a6c2" />
        <RainPuddleSvg cx={W * 0.50 - camX * 0.55} cy={H * 0.87} rx={165} ry={24} t={t} tint="rgba(68, 200, 228, 0.34)" />
      </g>
    );
  }

  if (env === "pool_dawn_deck") {
    return (
      <g>
        {/* Airy sunlit morning pool deck beneath tall arched glass skylights */}
        <rect x={-160} y={-40} width={W + 320} height={H * 0.58} fill="url(#skyDawn)" />
        {/* Architectural skylight pillars & arched glass frames */}
        {[0.08, 0.36, 0.64, 0.92].map((xr, idx) => (
          <rect key={idx} x={W * xr - camX * 0.35} y={-20} width={34} height={H * 0.60} fill="#253f4d" stroke="#101f28" strokeWidth={3} />
        ))}
        <rect x={-160} y={H * 0.50} width={W + 320} height={18} fill="#365c6e" />
        {/* Calm shimmering golden-turquoise morning swimming pool water */}
        <rect x={-160} y={H * 0.52} width={W + 320} height={H * 0.20} fill="#1f6e84" />
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1={W * (0.08 + i * 0.20) - camX * 0.4}
            y1={H * (0.57 + (i % 2) * 0.05)}
            x2={W * (0.22 + i * 0.20) - camX * 0.4}
            y2={H * (0.57 + (i % 2) * 0.05)}
            stroke="rgba(255, 224, 172, 0.48)"
            strokeWidth={3.5}
          />
        ))}
        {/* Sunlit poolside tile coping & starting block 6 */}
        <rect x={-160} y={H * 0.72} width={W + 320} height={H * 0.34} fill="#284754" />
        <rect x={-160} y={H * 0.71} width={W + 320} height={14} fill="#cbe4ec" />
        <rect x={W * 0.74 - camX * 0.45} y={H * 0.60} width={74} height={74} rx={4} fill="#dbe8ee" stroke="#18323e" strokeWidth={3.5} />
        <SignBox x={W * 0.74 - camX * 0.45} y={H * 0.61} w={74} h={30} text="06" bg="#1b4f62" fg="#f4fafc" fs={16} />
        {/* Diagonal warm sunrise rays */}
        <polygon points={`${W * 0.48},0 ${W * 0.86},0 ${W * 0.66},${H} ${W * 0.20},${H}`} fill="rgba(255, 224, 168, 0.14)" />
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="pool_mosaic" W={W} H={H} camX={camX} crimson={crimson} />
      <HangingFixtureSvg x={W * 0.5 - camX * 0.2} y={H * 0.04} w={215} col={crimson ? "#ff7070" : "#92f0ff"} glowRgba="rgba(105, 228, 252, 0.20)" />

      {env === "pool_office_window" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="lifeguard_wide"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill={crimson ? "#320c14" : "#0b2230"} />
                <rect x={windowRect.x} y={windowRect.y + windowRect.h * 0.62} width={windowRect.w} height={windowRect.h * 0.38} fill="#11546b" />
                <line x1={windowRect.x} y1={windowRect.y + windowRect.h * 0.62} x2={windowRect.x + windowRect.w} y2={windowRect.y + windowRect.h * 0.62} stroke="#72e8fc" strokeWidth={4} />
                {[0.14, 0.34, 0.54, 0.74].map((xr, i) => (
                  <rect key={i} x={windowRect.x + windowRect.w * xr} y={windowRect.y + windowRect.h * 0.74} width={44} height={9} fill={i % 2 === 0 ? "#d9443c" : "#eef6fa"} />
                ))}
                {/* Pool hall clock */}
                <rect x={windowRect.x + windowRect.w * 0.72} y={windowRect.y + windowRect.h * 0.14} width={76} height={28} fill="#0d1820" stroke="#366272" strokeWidth={2} />
                <text x={windowRect.x + windowRect.w * 0.72 + 38} y={windowRect.y + windowRect.h * 0.14 + 20} textAnchor="middle" fill="#ff5448" fontSize={14} fontWeight={800} fontFamily={FONT}>
                  23:55
                </text>
              </g>
            }
          />
          {/* Right side: red-white lifebuoy ring + shift plaque */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={230} h={42} text="CA TRỰC HỒ BƠI" bg="#123848" fg="#8cf0ff" fs={17} />
          <circle cx={W * 0.70 - camX * 0.38} cy={H * 0.36} r={58} fill="none" stroke="#dce6ec" strokeWidth={22} />
          <circle cx={W * 0.70 - camX * 0.38} cy={H * 0.36} r={58} fill="none" stroke="#d43630" strokeWidth={22} strokeDasharray="34 58" />
        </g>
      )}
      {env === "pool_locker_door" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.18} w={240} h={44} text="CỬA RA KHU BỂ BƠI" bg="#143e50" fg="#e8fbff" />
          {/* Metal changing lockers on left */}
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={W * (0.11 + i * 0.08) - camX * 0.36} y={H * 0.27} width={W * 0.072} height={H * 0.45} fill="#224656" stroke="#0c1b22" strokeWidth={3.5} />
              {[0, 1, 2].map((v) => (
                <line key={v} x1={W * (0.125 + i * 0.08) - camX * 0.36} y1={H * 0.31 + v * 12} x2={W * (0.165 + i * 0.08) - camX * 0.36} y2={H * 0.31 + v * 12} stroke="#0d222c" strokeWidth={3} />
              ))}
            </g>
          ))}
          <ThemedDoorwaySvg
            sceneId={scene.id}
            dx={dx}
            dy={dy}
            dw={dw}
            dh={dh}
            W={W}
            H={H}
            p={p}
            t={t}
            doorOpen={scene.door_open}
            knockShake={knockShake}
            innerBg="#082430"
            spill="rgba(85, 228, 250, 0.28)"
            doorStyle="pool_fiberglass"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "pool_lane_six" && (
        <g>
          {/* Glowing swimming pool water trough, crisp white poolside coping ledge & Lane 06 buoys + chrome ladder */}
          <rect x={-160} y={H * 0.55} width={W + 320} height={H * 0.19} fill={crimson ? "#4a1218" : "#125c72"} />
          <line x1={-160} y1={H * 0.55} x2={W + 160} y2={H * 0.55} stroke="#88f0ff" strokeWidth={5} />
          <rect x={-160} y={H * 0.735} width={W + 320} height={18} fill="#b8d6e0" stroke="#0c2632" strokeWidth={3} />
          {/* Animated lane 6 floating rope */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const bob = Math.sin(t * 3.2 + i * 0.9) * 3;
            return (
              <rect
                key={i}
                x={W * (0.06 + i * 0.115) - camX * 0.38}
                y={H * 0.63 + bob}
                width={58}
                height={14}
                rx={5}
                fill={i % 2 === 0 ? "#dc4038" : "#eef6fa"}
                stroke="#0c2632"
                strokeWidth={2}
              />
            );
          })}
          {/* Chrome pool ladder on left & starting block #6 on right */}
          <path d={`M ${W * 0.18 - camX * 0.38} ${H * 0.72} L ${W * 0.18 - camX * 0.38} ${H * 0.44} A 26 24 0 0 1 ${W * 0.18 + 52 - camX * 0.38} ${H * 0.44} L ${W * 0.18 + 52 - camX * 0.38} ${H * 0.64}`} fill="none" stroke="#c8dce6" strokeWidth={8} />
          <SignBox x={W * 0.66 - camX * 0.38} y={H * 0.34} w={164} h={44} text="LÀN SỐ 06 · 2.8M" bg="#8c2024" fg="#fff4ec" fs={17} />
        </g>
      )}
      {env === "pool_pump_console" && (
        <g>
          {/* Twin filtration pressure tanks, PVC pipe manifold & pump breaker panel */}
          {[0.14, 0.30].map((xr, idx) => (
            <g key={idx}>
              <rect x={W * xr - camX * 0.38} y={H * 0.28} width={118} height={H * 0.44} rx={36} fill="#1d566c" stroke="#0a1c24" strokeWidth={4.5} />
              <circle cx={W * xr + 59 - camX * 0.38} cy={H * 0.44} r={22} fill="#e6f0f2" stroke="#10242c" strokeWidth={3.5} />
              <line x1={W * xr + 59 - camX * 0.38} y1={H * 0.44} x2={W * xr + 72 - camX * 0.38} y2={H * 0.44 - 8} stroke="#c82828" strokeWidth={3} />
            </g>
          ))}
          <rect x={W * 0.12 - camX * 0.38} y={H * 0.18} width={W * 0.48} height={18} fill="#3c768a" stroke="#0c1d26" strokeWidth={3} />
          <rect x={W * 0.46 - camX * 0.38} y={H * 0.34} width={165} height={H * 0.38} fill="#213844" stroke="#0b1820" strokeWidth={4} />
          <SignBox x={W * 0.47 - camX * 0.38} y={H * 0.36} w={144} h={34} text="BƠM SỐ 2: ON" bg="#12242c" fg="#54f09a" fs={14} />
          {clue && <ClueCard cx={W * 0.74 - camX * 0.4} cy={H * 0.28} l1="MÁY BƠM ĐÁY · 23:45" l2="NẮP CỐNG ĐÃ MỞ" accent="#5ad8f2" />}
        </g>
      )}
      {env === "pool_deep_drain" && (
        <g>
          {/* Deep 2.8m tiled suction basin with illuminated underwater viewport & bubbling iron drain grate */}
          <rect x={W * 0.12 - camX * 0.36} y={H * 0.20} width={W * 0.76} height={H * 0.52} rx={10} fill={crimson ? "#3a0c14" : "#0a2f3e"} stroke="#1f5c72" strokeWidth={6} />
          {[0.24, 0.50, 0.76].map((xr, idx) => (
            <circle key={idx} cx={W * xr - camX * 0.36} cy={H * 0.36} r={34} fill="rgba(105, 232, 255, 0.20)" stroke="#5cc4dc" strokeWidth={3} />
          ))}
          {/* Main deep suction drain grate with rising bubbles */}
          <rect x={W * 0.40 - camX * 0.36} y={H * 0.62} width={220} height={36} rx={4} fill="#162228" stroke="#648694" strokeWidth={4} />
          {[0, 1, 2, 3, 4, 5].map((k) => (
            <line key={k} x1={W * 0.415 + k * 34 - camX * 0.36} y1={H * 0.62} x2={W * 0.415 + k * 34 - camX * 0.36} y2={H * 0.62 + 36} stroke="#0a1216" strokeWidth={5} />
          ))}
          {[0, 1, 2, 3, 4].map((b) => {
            const prog = (t * 0.7 + b * 0.21) % 1.0;
            return (
              <circle
                key={b}
                cx={W * (0.44 + b * 0.03) - camX * 0.36 + Math.sin(t * 4 + b) * 10}
                cy={H * 0.61 - prog * H * 0.36}
                r={5 + (b % 3) * 3}
                fill="none"
                stroke="rgba(180, 245, 255, 0.55)"
                strokeWidth={2}
              />
            );
          })}
        </g>
      )}
    </g>
  );
};

export const MidnightCinemaBackdrop: React.FC<ThemeBackdropProps> = ({
  scene,
  W,
  H,
  camX,
  p,
  t,
  crimson,
  clue,
  knockShake,
  windowRect,
  renderWindowActors,
  renderDoorActors,
}) => {
  const env = scene.environment;
  const dx = W * 0.6 - camX * 0.4;
  const dy = H * 0.14;
  const dw = W * 0.26;
  const dh = H * 0.58;

  if (env === "cinema_rainy_marquee") {
    return (
      <g>
        <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill="url(#skyNight)" />
        <rect x={-160} y={H * 0.70} width={W + 320} height={H * 0.36} fill="#181216" />
        {/* Vintage cinema theater facade */}
        <rect x={W * 0.14 - camX * 0.4} y={H * 0.10} width={W * 0.72} height={H * 0.62} fill="#26131a" stroke="#0d0608" strokeWidth={4} />
        {/* Art-deco marquee canopy with glowing bulb rim */}
        <rect x={W * 0.22 - camX * 0.4} y={H * 0.16} width={W * 0.56} height={74} fill="#1c0d12" stroke="#d8a244" strokeWidth={5} />
        <SignBox x={W * 0.24 - camX * 0.4} y={H * 0.175} w={W * 0.52} h={56} text="RẠP ĐẠI NAM · SUẤT 0H" bg="#e0ad48" fg="#1c0c0e" fs={24} />
        {/* Illuminated poster boxes left & right + crimson double foyer doors */}
        {[0.19, 0.71].map((xr, idx) => (
          <g key={idx}>
            <rect x={W * xr - camX * 0.4} y={H * 0.35} width={114} height={154} fill="#461822" stroke="#d4a448" strokeWidth={4} />
            <rect x={W * xr + 14 - camX * 0.4} y={H * 0.38} width={86} height={104} fill="#1b0e14" />
          </g>
        ))}
        <rect x={W * 0.38 - camX * 0.4} y={H * 0.34} width={W * 0.24} height={H * 0.38} fill="#761a24" stroke="#140608" strokeWidth={5} />
        <line x1={W * 0.50 - camX * 0.4} y1={H * 0.34} x2={W * 0.50 - camX * 0.4} y2={H * 0.72} stroke="#140608" strokeWidth={5} />
        <RainPuddleSvg cx={W * 0.50 - camX * 0.55} cy={H * 0.87} rx={170} ry={24} t={t} tint="rgba(225, 168, 72, 0.30)" />
      </g>
    );
  }

  if (env === "cinema_dawn_lobby") {
    return (
      <g>
        {/* Bright sunlit morning glass cinema lobby plaza */}
        <rect x={-160} y={-40} width={W + 320} height={H * 0.62} fill="url(#skyDawn)" />
        {/* Grand tall glass lobby windows & warm beige/burgundy columns */}
        <rect x={W * 0.06 - camX * 0.35} y={H * 0.08} width={W * 0.88} height={H * 0.64} fill="#361c22" stroke="#14090c" strokeWidth={4} />
        {[0.12, 0.38, 0.64].map((xr, i) => (
          <rect key={i} x={W * xr - camX * 0.35} y={H * 0.14} width={W * 0.22} height={H * 0.56} fill="rgba(255, 224, 174, 0.38)" stroke="#b88d42" strokeWidth={5} />
        ))}
        {/* Sunlit brass ticket kiosk at left */}
        <rect x={W * 0.15 - camX * 0.42} y={H * 0.42} width={160} height={H * 0.30} fill="#4d1c24" stroke="#c89a44" strokeWidth={4} />
        <SignBox x={W * 0.16 - camX * 0.42} y={H * 0.38} w={140} h={34} text="QUẦY VÉ · SÁNG" bg="#c89a44" fg="#1c0d10" fs={14} />
        {/* Tiled sunlit foyer floor + red carpet */}
        <rect x={-160} y={H * 0.70} width={W + 320} height={H * 0.36} fill="#3d2b2a" />
        <polygon points={`${W * 0.38 - camX * 0.4},${H * 0.70} ${W * 0.62 - camX * 0.4},${H * 0.70} ${W * 0.76 - camX * 0.65},${H} ${W * 0.24 - camX * 0.65},${H}`} fill="#6e1e2a" stroke="#d4a64c" strokeWidth={3} />
        <polygon points={`${W * 0.56},0 ${W},0 ${W * 0.78},${H} ${W * 0.26},${H}`} fill="rgba(255, 226, 170, 0.16)" />
      </g>
    );
  }

  return (
    <g>
      <TexturedInteriorShell material="cinema_velvet" W={W} H={H} camX={camX} crimson={crimson} />

      {env === "cinema_projection_glass" && windowRect && (
        <g>
          <WindowPortal
            sceneId={scene.id}
            windowRect={windowRect}
            frameStyle="projection_slit"
            renderWindowActors={renderWindowActors}
            exterior={
              <g>
                <rect x={windowRect.x} y={windowRect.y} width={windowRect.w} height={windowRect.h} fill="#14070a" />
                {/* Glowing cinema screen in distance + tiered red seat silhouettes */}
                <rect x={windowRect.x + windowRect.w * 0.18} y={windowRect.y + windowRect.h * 0.10} width={windowRect.w * 0.64} height={windowRect.h * 0.42} fill="rgba(218, 214, 198, 0.85)" />
                {[0, 1].map((r) => (
                  <g key={r}>
                    {[0, 1, 2, 3, 4, 5].map((c) => (
                      <rect key={c} x={windowRect.x + 28 + c * 98} y={windowRect.y + windowRect.h * (0.64 + r * 0.18)} width={64} height={34} rx={4} fill="#5e1620" />
                    ))}
                  </g>
                ))}
              </g>
            }
          />
          {/* Right side: stacked silver film canisters + booth plaque */}
          <SignBox x={W * 0.58 - camX * 0.38} y={H * 0.16} w={230} h={42} text="PHÒNG MÁY CHIẾU" bg="#7c1c24" />
          {[0, 1, 2].map((i) => (
            <g key={i}>
              <rect x={W * 0.60 - camX * 0.38} y={H * (0.28 + i * 0.11)} width={175} height={36} rx={6} fill="#3c424a" stroke="#101216" strokeWidth={3} />
              <circle cx={W * 0.60 + 28 - camX * 0.38} cy={H * (0.28 + i * 0.11) + 18} r={10} fill="#b88c3a" />
            </g>
          ))}
        </g>
      )}
      {env === "cinema_auditorium_door" && (
        <g>
          <SignBox x={W * 0.11 - camX * 0.35} y={H * 0.20} w={225} h={44} text="CỬA KHÁN ĐÀI G" bg="#881e26" />
          {/* Framed 1996 movie poster & brass velvet rope stanchion on left */}
          <rect x={W * 0.14 - camX * 0.36} y={H * 0.30} width={126} height={175} fill="#180c10" stroke="#c89a44" strokeWidth={5} />
          <text x={W * 0.14 + 63 - camX * 0.36} y={H * 0.39} textAnchor="middle" fill="#e6c072" fontSize={14} fontWeight={800} fontFamily={FONT}>
            SUẤT 1996
          </text>
          {/* Illuminated green EXIT sign above doorway */}
          <SignBox x={dx + dw * 0.24} y={dy - 48} w={dw * 0.52} h={32} text="LỐI RA · EXIT" bg="#165a34" fg="#b8ffd2" fs={14} />
          <ThemedDoorwaySvg
            sceneId={scene.id}
            dx={dx}
            dy={dy}
            dw={dw}
            dh={dh}
            W={W}
            H={H}
            p={p}
            t={t}
            doorOpen={scene.door_open}
            knockShake={knockShake}
            innerBg="#14060a"
            spill="rgba(255, 198, 132, 0.22)"
            doorStyle="cinema_velvet"
            renderDoorActors={renderDoorActors}
          />
        </g>
      )}
      {env === "cinema_red_seats" && (
        <g>
          {/* Volumetric projector cone across dark auditorium ceiling */}
          <polygon points={`${W * 0.88},${H * 0.04} ${W * 0.10},${H * 0.30} ${W * 0.10},${H * 0.56}`} fill="rgba(235, 224, 196, 0.08)" />
          {[0, 1, 2].map((r) => (
            <g key={r}>
              {[0, 1, 2, 3, 4, 5, 6].map((c) => {
                const isG13 = r === 1 && c === 3;
                return (
                  <g key={c}>
                    <rect
                      x={W * (0.11 + c * 0.115) - camX * 0.4}
                      y={H * (0.40 + r * 0.11)}
                      width={86}
                      height={68}
                      rx={8}
                      fill={isG13 ? "#9c222c" : "#681822"}
                      stroke={isG13 ? "#f0c868" : "#16080b"}
                      strokeWidth={isG13 ? 4 : 3}
                    />
                    {isG13 && (
                      <text x={W * (0.11 + c * 0.115) + 43 - camX * 0.4} y={H * (0.40 + r * 0.11) + 40} textAnchor="middle" fill="#ffe6a8" fontSize={15} fontWeight={900} fontFamily={FONT}>
                        G-13
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          ))}
          <SignBox x={W * 0.72 - camX * 0.38} y={H * 0.14} w={190} h={42} text="HÀNG GHẾ G" bg="#902028" />
        </g>
      )}
      {env === "cinema_projector_room" && (
        <g>
          {/* Vintage 35mm cinema projector tower with rotating spoked film reels */}
          <rect x={W * 0.22 - camX * 0.38} y={H * 0.38} width={175} height={H * 0.34} rx={8} fill="#252930" stroke="#0c0d10" strokeWidth={4.5} />
          {[0.25, 0.35].map((xr, idx) => {
            const ang = ((t * (idx === 0 ? 110 : -110)) % 360).toFixed(1);
            const rx = W * xr - camX * 0.38;
            const ry = H * 0.26;
            return (
              <g key={idx} transform={`translate(${rx}, ${ry}) rotate(${ang})`}>
                <circle cx={0} cy={0} r={54} fill="#181c22" stroke="#c89a42" strokeWidth={5} />
                <line x1={-46} y1={0} x2={46} y2={0} stroke="#606a76" strokeWidth={4} />
                <line x1={0} y1={-46} x2={0} y2={46} stroke="#606a76" strokeWidth={4} />
                <circle cx={0} cy={0} r={12} fill="#d8ae56" />
              </g>
            );
          })}
          {/* Projection lens shooting flickering beam leftward */}
          <rect x={W * 0.16 - camX * 0.38} y={H * 0.42} width={66} height={36} rx={4} fill="#3a404a" stroke="#0b0d10" strokeWidth={3} />
          <polygon points={`${W * 0.16 - camX * 0.38},${H * 0.43} ${-120},${H * 0.22} ${-120},${H * 0.66} ${W * 0.16 - camX * 0.38},${H * 0.45}`} fill="rgba(255, 240, 200, 0.18)" />
          {clue && <ClueCard cx={W * 0.72 - camX * 0.4} cy={H * 0.28} l1="CUỘN PHIM 1996" l2="KHÔNG CÓ NGUỒN ĐIỆN" accent="#e0b254" />}
        </g>
      )}
      {env === "cinema_cursed_screen" && (
        <g>
          {/* Heavy pleated stage velvet curtains + bright flickering cursed movie screen */}
          <rect x={W * 0.14 - camX * 0.35} y={H * 0.08} width={W * 0.72} height={H * 0.52} fill="#dcd8c8" stroke="#180a0c" strokeWidth={8} />
          {/* Eerie silhouette inside the cursed film frame */}
          <ellipse cx={W * 0.50 - camX * 0.35} cy={H * 0.24} rx={36} ry={42} fill="rgba(18, 16, 20, 0.86)" />
          <path d={`M ${W * 0.44 - camX * 0.35} ${H * 0.59} Q ${W * 0.50 - camX * 0.35} ${H * 0.26} ${W * 0.56 - camX * 0.35} ${H * 0.59} Z`} fill="rgba(18, 16, 20, 0.86)" />
          {/* Left & right velvet stage drapes */}
          <rect x={W * 0.06 - camX * 0.36} y={H * 0.04} width={W * 0.10} height={H * 0.66} fill="#66141e" stroke="#180608" strokeWidth={4} />
          <rect x={W * 0.84 - camX * 0.36} y={H * 0.04} width={W * 0.10} height={H * 0.66} fill="#66141e" stroke="#180608" strokeWidth={4} />
          {/* Stage lip & warm footlights */}
          <rect x={W * 0.08 - camX * 0.35} y={H * 0.60} width={W * 0.84} height={24} fill="#3a161c" stroke="#140608" strokeWidth={3} />
          {[0.22, 0.38, 0.54, 0.70, 0.80].map((xr, i) => (
            <circle key={i} cx={W * xr - camX * 0.35} cy={H * 0.60} r={7} fill="#f2c468" />
          ))}
        </g>
      )}
    </g>
  );
};
