export interface CharacterDef {
  name?: string;
  skin?: string;
  eye_color?: string;
  hair_color?: string;
  hair_style?: string;
  outfit_style?: string;
  outfit_color?: string;
  inner_color?: string;
  accent_color?: string;
  pants_color?: string;
  shoe_color?: string;
  face_features?: string[];
  prop?: string | null;
  scale?: number;
  rive_src?: string;
  sprite_src?: string;
  no_flip?: boolean;
}

export interface ActorOverride {
  action?: string;
  expression?: string;
  facing?: number;
  prop?: string | null;
  sprite_src?: string;
}

export interface PhotoCardSpec {
  src: string;
  caption: string;
  year?: string;
  position?: "right" | "left" | "center";
  rotate_deg?: number;
  delay_sec?: number;
}

export interface EmphasisPopSpec {
  text: string;
  sub?: string;
  color?: "red" | "yellow" | "green";
  delay_sec?: number;
}

export interface RewindFxSpec {
  from_year: number;
  to_year: number;
  label?: string;
  duration_sec?: number;
}

export interface LiveChatMessage {
  user: string;
  text: string;
  badge?: "BOTOC" | "FAN" | "MOD" | "VIP";
  color?: string;
  delay_sec?: number;
}

export interface LiveChatSpec {
  title?: string;
  viewers?: string;
  position?: "right" | "left";
  messages: LiveChatMessage[];
}

export interface MemeIntercutSpec {
  tag?: string;
  headline: string;
  counter_from?: number;
  counter_to?: number;
  counter_suffix?: string;
  accent?: "red" | "yellow" | "purple";
  shake?: boolean;
  delay_sec?: number;
}

export interface PhoneAlertSpec {
  badge?: string;
  title: string;
  subtitle?: string;
  note?: string;
  theme?: "red" | "vip_k" | "green";
}

export interface ActorSpec {
  char_id: string;
  action?: string;
  expression?: string;
  facing?: number;
  chair_color?: string;
  depth_layer?: "back" | "front";
  prop?: string | null;
  wet?: boolean;
  behind_window?: boolean;
  through_door?: boolean;
  x_pct?: number;
  x_start_pct?: number;
  x_end_pct?: number;
  y_pct?: number;
  foot_y_pct?: number;
  win_x_pct?: number;
  win_foot_pct?: number;
  scale?: number;
}

export interface LineTiming {
  speaker: string;
  text: string;
  rel_start: number;
  dur: number;
  label?: string;
  subtitle_color?: string;
  actor_overrides?: Record<string, ActorOverride>;
  stage_slide?: string;
  emphasis_pop?: EmphasisPopSpec;
  phone_alert?: PhoneAlertSpec;
  photo_card?: PhotoCardSpec;
  meme_intercut?: MemeIntercutSpec;
}

export interface SceneSpec {
  id: number;
  environment: string;
  camera_shot?: string;
  camera_x_pct?: number;
  stage_slide?: string;
  hide_tea_table?: boolean;
  emphasis_pop?: EmphasisPopSpec;
  transition?: string;
  weather?: string;
  lightning?: boolean;
  light_beam?: boolean;
  crimson_twist?: boolean;
  door_open?: string;
  sfx?: string;
  flashback?: boolean;
  flashback_label?: string;
  rule_card?: { number?: number; kind?: "rule" | "violation"; title?: string; text?: string };
  bulb_broken?: boolean;
  clock_revealed?: boolean;
  clue_revealed?: boolean;
  radio_static_fx?: boolean;
  radio_battery_out?: boolean;
  title_eyebrow?: string;
  title_main?: string;
  title_sub?: string;
  title_theme?: string;
  backdrop_fallen?: boolean;
  phone_alert?: PhoneAlertSpec;
  bg_src?: string;
  chapter_num?: string;
  chapter_title?: string;
  chapter_year?: string;
  timeline_label?: string;
  particles?: "none" | "dust_gold" | "sparks_red" | "hearts" | "confetti" | "snow_bokeh";
  photo_card?: PhotoCardSpec;
  rewind_fx?: RewindFxSpec;
  live_chat?: LiveChatSpec;
  meme_intercut?: MemeIntercutSpec;
  lead_pause?: number;
  j_cut_sec?: number;
  frame_start: number;
  frame_end: number;
  start_sec?: number;
  end_sec?: number;
  actors?: ActorSpec[];
  actor_actions?: Record<string, Omit<ActorSpec, "char_id">>;
  line_timings?: LineTiming[];
  lines?: Array<{
    speaker?: string;
    text: string;
    actor_overrides?: Record<string, ActorOverride>;
    stage_slide?: string;
    emphasis_pop?: EmphasisPopSpec;
    phone_alert?: PhoneAlertSpec;
    photo_card?: PhotoCardSpec;
    meme_intercut?: MemeIntercutSpec;
  }>;
}

export interface LipsyncSegment {
  char_id?: string;
  rig_role?: string;
  frame_start: number;
  rms_curve: number[];
}

export interface MovieTimeline {
  fps: number;
  total_frames: number;
  width: number;
  height: number;
  characters: Record<string, CharacterDef>;
  scenes: SceneSpec[];
  lipsync_segments: LipsyncSegment[];
  audioUrl?: string;
  short_header?: string;
  short_episode?: string;
}
