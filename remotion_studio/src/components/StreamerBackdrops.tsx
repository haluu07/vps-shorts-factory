import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { SceneSpec } from "../types";
import { StreamRoomBackdrop } from "./backdrops/StreamRoomBackdrop";
import { GamingHouseBackdrop } from "./backdrops/GamingHouseBackdrop";
import { ErangelBackdrop, NetCafeBackdrop } from "./backdrops/NetCafeAndErangelBackdrops";
import { EsportsArenaBackdrop, ParkHyattWeddingBackdrop } from "./backdrops/ArenaAndWeddingBackdrops";
import {
  CaoLanhRiverBackdrop,
  FlowerStallBackdrop,
  SaigonBanhTrangBackdrop,
  WorldTravelOutroBackdrop,
} from "./backdrops/HometownAndOutroBackdrops";

export const DOC_VALID_BACKDROPS = [
  "chapter_card",
  "bo_cao_lanh_river",
  "bo_flower_stall_dongthap",
  "bo_net_cafe_2017",
  "bo_pubg_erangel",
  "bo_esports_lan_stage",
  "bo_stream_studio_rgb",
  "bo_refund_hangout",
  "bo_saigon_banh_trang",
  "bo_park_hyatt_wedding",
  "bo_world_travel_outro",
] as const;

export const StreamerBackdropLayer: React.FC<{
  scene: SceneSpec;
  W: number;
  H: number;
  camX?: number;
  stageSlide?: string;
  photoPos?: "left" | "right" | "center";
}> = ({ scene, W, stageSlide, photoPos }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const env = scene.environment || "bo_stream_studio_rgb";

  if (env === "bo_cao_lanh_river") {
    return <CaoLanhRiverBackdrop W={W} t={t} photoPos={photoPos} />;
  }
  if (env === "bo_flower_stall_dongthap") {
    return <FlowerStallBackdrop W={W} t={t} photoPos={photoPos} />;
  }
  if (env === "bo_net_cafe_2017") {
    return <NetCafeBackdrop W={W} t={t} />;
  }
  if (env === "bo_pubg_erangel") {
    return <ErangelBackdrop W={W} t={t} />;
  }
  if (env === "bo_esports_lan_stage") {
    return <EsportsArenaBackdrop W={W} t={t} stageSlide={stageSlide || scene.stage_slide} photoPos={photoPos} />;
  }
  if (env === "bo_stream_studio_rgb") {
    return <StreamRoomBackdrop W={W} t={t} photoPos={photoPos} />;
  }
  if (env === "bo_refund_hangout") {
    return <GamingHouseBackdrop W={W} t={t} />;
  }
  if (env === "bo_saigon_banh_trang") {
    return <SaigonBanhTrangBackdrop W={W} t={t} photoPos={photoPos} />;
  }
  if (env === "bo_park_hyatt_wedding") {
    return <ParkHyattWeddingBackdrop W={W} t={t} photoPos={photoPos} />;
  }
  return <WorldTravelOutroBackdrop W={W} t={t} photoPos={photoPos} />;
};
