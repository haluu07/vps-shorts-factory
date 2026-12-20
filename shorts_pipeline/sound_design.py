"""Procedural 48kHz stereo horror BGM, SFX synthesis, and auto-ducking mixer."""

from __future__ import annotations

import subprocess
import wave
from pathlib import Path
from typing import Any

import numpy as np

SAMPLE_RATE = 48000

MOOD_LEVELS = {
    "normal": 0.48,
    "tense": 0.80,
    "silence": 0.14,
    "climax": 0.98,
    "outro": 0.44,
}

_INTERIOR_ENV_NAMES = {
    "window_peek_inside",
    "guard_post_door_porch",
    "door_opening_entry",
    "guard_post_interior",
    "guard_post_desk",
    "guard_post_bedroom_door",
    "guard_post_clock_wall",
    "guard_post_floor_dry",
    "guard_post_storm_breach",
    "station_ticket_hall",
    "train_carriage_interior",
    "train_vestibule_door",
    "train_ghost_carriage",
    "interior_beam",
    "boarding_hallway",
    "night_bedroom",
    "weigh_booth_window", "weigh_booth_entry", "weigh_control_console", "weigh_truck_cargo",
    "laundry_glass_front", "laundry_door_entry", "laundry_washer_row", "laundry_folding_counter", "laundry_back_boiler",
    "b4_ramp_entrance", "b4_guard_booth_window", "b4_barrier_gate", "b4_pillar_corridor", "b4_elevator_lobby", "b4_phantom_level_b5",
    "coldroom_viewport", "coldroom_heavy_door", "coldroom_aisle_shelves", "coldroom_packing_desk", "coldroom_deep_freezer",
    "pool_office_window", "pool_locker_door", "pool_lane_six", "pool_pump_console", "pool_deep_drain",
    "cinema_projection_glass", "cinema_auditorium_door", "cinema_red_seats", "cinema_projector_room", "cinema_cursed_screen",
    "workshop_glass_partition", "workshop_roller_door", "workshop_mannequin_floor", "workshop_sculpt_table", "workshop_storage_attic",
    "lighthouse_porthole_view", "lighthouse_iron_hatch", "lighthouse_lantern_room", "lighthouse_spiral_desk", "lighthouse_sea_cave",
    "barber_shop_window", "barber_glass_door", "barber_mirror_chairs", "barber_counter_drawer", "barber_dark_backroom",
    "ferry_wheelhouse_window", "ferry_cabin_door", "ferry_engine_desk", "ferry_lower_hull",
    # Season 2 interior environments
    "zmb_lobby_window", "zmb_stairwell_door", "zmb_flooded_stairs", "zmb_dark_corridor", "zmb_apt_livingroom", "zmb_pharmacy_room", "zmb_radio_booth",
    "sch_guard_window", "sch_classroom_door", "sch_classroom_12a3", "sch_empty_hallway", "sch_biology_lab", "sch_old_library", "sch_restroom_mirror", "sch_bell_tower",
    "flk_ancestral_window", "flk_wooden_door", "flk_altar_hall", "flk_mud_kitchen", "flk_abandoned_shrine",
    "mim_living_window", "mim_cabin_door", "mim_fireplace_hall", "mim_dark_kitchen", "mim_upper_hallway", "mim_bedroom_mirror", "mim_cellar_trap",
    "anl_parlor_window", "anl_foyer_door", "anl_grand_staircase", "anl_draped_salon", "anl_portrait_hall", "anl_vhs_archive", "anl_doll_attic", "anl_wine_cellar",
    "cav_crystal_window", "cav_mouth_arch", "cav_narrow_tunnel", "cav_glowing_lake", "cav_ancient_tombs", "cav_collapsed_shaft",
}


def _boxcar_smooth(x: np.ndarray, k: int) -> np.ndarray:
    """O(N) exact edge-padded moving average via float64 prefix sums."""
    if len(x) == 0 or k <= 1:
        return x.astype(np.float32)
    k = max(3, int(k))
    if k % 2 == 0:
        k += 1
    pad = k // 2
    padded = np.pad(x.astype(np.float64), pad, mode="edge")
    cs = np.empty(len(padded) + 1, dtype=np.float64)
    cs[0] = 0.0
    np.cumsum(padded, out=cs[1:])
    return ((cs[k:] - cs[:-k]) / float(k)).astype(np.float32)


def _smooth_lowpass(x: np.ndarray, alpha: float) -> np.ndarray:
    """O(N) double-pass triangular low-pass filter (safe for 10+ minute audio)."""
    k = max(3, int(round(1.0 / max(alpha, 1e-4))))
    k2 = max(3, k // 2)
    return _boxcar_smooth(_boxcar_smooth(x, k2), k2)


def _envelope_smooth(env: np.ndarray, smooth_sec: float, sr: int) -> np.ndarray:
    """O(N) smooth step envelope via double moving average (no sudden gain jumps)."""
    k = max(3, int(round(smooth_sec * sr)))
    k2 = max(3, k // 2)
    return _boxcar_smooth(_boxcar_smooth(env, k2), k2)


def _generate_horror_piano(n: int, sample_rate: int) -> tuple[np.ndarray, np.ndarray]:
    """Synthesize sparse haunting minor/Phrygian felt piano notes with stereo echo tail."""
    mono = np.zeros(n, dtype=np.float32)
    motif = [220.0, 233.08, 329.63, 261.63, 349.23, 220.0, 196.0, 110.0]
    spacings = [4.2, 3.6, 4.8, 3.9, 4.5, 5.1]
    note_dur = 2.8
    note_n = int(note_dur * sample_rate)
    tn = np.arange(note_n, dtype=np.float32) / float(sample_rate)
    attack = np.minimum(1.0, tn / 0.024)

    cursor_s = 1.4
    idx = 0
    total_sec = n / float(sample_rate)
    while cursor_s < total_sec - 1.5:
        freq = motif[idx % len(motif)]
        pos = int(round(cursor_s * sample_rate))
        seg_n = min(note_n, n - pos)
        if seg_n > 64:
            t_seg = tn[:seg_n]
            env = attack[:seg_n] * np.exp(-t_seg * 1.45)
            tone = (
                0.70 * np.sin(2.0 * np.pi * freq * t_seg)
                + 0.22 * np.sin(2.0 * np.pi * (freq * 2.0) * t_seg) * np.exp(-t_seg * 2.1)
                + 0.08 * np.sin(2.0 * np.pi * (freq * 3.0) * t_seg) * np.exp(-t_seg * 3.2)
            )
            mono[pos : pos + seg_n] += tone * env * 0.24
        cursor_s += spacings[idx % len(spacings)]
        idx += 1

    delay_samps = int(0.19 * sample_rate)
    echo = np.roll(mono, delay_samps) * 0.42
    if delay_samps > 0:
        echo[:delay_samps] = 0.0
    left = mono * 0.88 + echo * 0.28
    right = np.roll(mono, int(0.014 * sample_rate)) * 0.84 + echo * 0.62
    return left.astype(np.float32), right.astype(np.float32)


def generate_horror_bgm(
    total_sec: float,
    scene_timeline: list[dict[str, Any]],
    sample_rate: int = SAMPLE_RATE,
) -> np.ndarray:
    """Synthesize layered dark drone, cello pad, sparse piano, wind, rain & train ambience."""
    n = int(round(total_sec * sample_rate))
    t = np.arange(n, dtype=np.float32) / float(sample_rate)

    # 1. Dark bass drone + warm cello harmonic fifth
    lfo = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.11 * t)
    drone = (
        0.34 * np.sin(2.0 * np.pi * 55.0 * t)
        + 0.22 * np.sin(2.0 * np.pi * 55.35 * t + 0.7)
        + 0.20 * np.sin(2.0 * np.pi * 82.41 * t)
        + 0.16 * np.sin(2.0 * np.pi * 110.0 * t + 0.3)
        + 0.10 * np.sin(2.0 * np.pi * 164.81 * t + 0.5)
        + 0.24 * lfo * np.sin(2.0 * np.pi * 27.5 * t)
    )
    drone *= 0.82 + 0.18 * np.sin(2.0 * np.pi * 0.23 * t + 1.2)

    # 2. Eerie filtered wind + bandpass rain bed
    rng = np.random.default_rng(42)
    noise_l = rng.standard_normal(n).astype(np.float32)
    noise_r = rng.standard_normal(n).astype(np.float32)
    wind_l = _smooth_lowpass(noise_l, 0.004) * 3.8
    wind_r = _smooth_lowpass(noise_r, 0.004) * 3.8
    wind_swell = 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.07 * t))
    wind_l *= wind_swell
    wind_r *= 0.45 + 0.55 * (0.5 + 0.5 * np.sin(2.0 * np.pi * 0.07 * t + 0.9))

    rain_swell = 0.78 + 0.22 * np.sin(2.0 * np.pi * 0.19 * t)
    # Crisp layered stereo rainfall (broad splash + delicate high droplet sizzle)
    rain_mid_l = _smooth_lowpass(noise_l, 0.26) - _smooth_lowpass(noise_l, 0.032)
    rain_mid_r = _smooth_lowpass(noise_r, 0.26) - _smooth_lowpass(noise_r, 0.032)
    drop_mask_l = (rng.random(n) > 0.9992).astype(np.float32) * rng.uniform(0.35, 0.95, size=n).astype(np.float32)
    drop_mask_r = (rng.random(n) > 0.9992).astype(np.float32) * rng.uniform(0.35, 0.95, size=n).astype(np.float32)
    rain_l = (rain_mid_l * 1.18 + _smooth_lowpass(drop_mask_l, 0.18) * 1.8) * rain_swell
    rain_r = (rain_mid_r * 1.18 + _smooth_lowpass(drop_mask_r, 0.18) * 1.8) * (
        0.78 + 0.22 * np.sin(2.0 * np.pi * 0.19 * t + 1.1)
    )

    # 3. Hypnotic muffled railway clack ("cục-tắc ... cục-tắc") below 220Hz
    cyc_t = t % 1.25
    b1 = np.sin(2.0 * np.pi * 62.0 * cyc_t) * np.exp(-cyc_t * 18.0) * np.minimum(1.0, cyc_t / 0.012)
    dt2 = np.maximum(0.0, cyc_t - 0.24)
    b2 = np.sin(2.0 * np.pi * 54.0 * dt2) * np.exp(-dt2 * 18.0) * np.minimum(1.0, dt2 / 0.012) * (cyc_t >= 0.24)
    train_rumble = _smooth_lowpass((b1 + 0.85 * b2).astype(np.float32), 0.025) * 1.15

    # 4. Eerie minor-second harmonic pad + sparse haunting piano motif
    pad_osc = (
        0.55 * np.sin(2.0 * np.pi * 220.0 * t)
        + 0.45 * np.sin(2.0 * np.pi * 233.08 * t + 0.4)
        + 0.25 * np.sin(2.0 * np.pi * 329.63 * t)
    )
    pad_shimmer = 0.5 + 0.5 * np.sin(2.0 * np.pi * 0.17 * t)
    pad = pad_osc * pad_shimmer
    piano_l, piano_r = _generate_horror_piano(n, sample_rate)

    # Build dynamic mood, pad, piano, rain & theme-reactive ambience envelopes
    mood_env = np.full(n, 0.48, dtype=np.float32)
    pad_env = np.zeros(n, dtype=np.float32)
    piano_env = np.full(n, 0.18, dtype=np.float32)
    rain_env = np.zeros(n, dtype=np.float32)
    train_env = np.zeros(n, dtype=np.float32)
    hum_env = np.zeros(n, dtype=np.float32)

    for sc in scene_timeline:
        s_idx = max(0, int(round(sc["start_sec"] * sample_rate)))
        e_idx = min(n, int(round(sc["end_sec"] * sample_rate)))
        mood = sc.get("bgm_mood", "normal")
        env_name = str(sc.get("environment") or "")
        weather = str(sc.get("weather") or "mist")

        mood_env[s_idx:e_idx] = MOOD_LEVELS.get(mood, 0.48)
        if mood in ("tense", "climax"):
            pad_env[s_idx:e_idx] = 0.22 if mood == "tense" else 0.40
        elif mood == "outro":
            pad_env[s_idx:e_idx] = 0.14

        if mood == "silence":
            piano_env[s_idx:e_idx] = 0.0
        elif mood == "climax":
            piano_env[s_idx:e_idx] = 0.08
        else:
            piano_env[s_idx:e_idx] = 0.22 if mood == "tense" else 0.26

        if weather == "rain":
            rain_env[s_idx:e_idx] = 0.115 if env_name in _INTERIOR_ENV_NAMES else 0.215
        elif weather == "storm":
            rain_env[s_idx:e_idx] = 0.165 if env_name in _INTERIOR_ENV_NAMES else 0.285

        if env_name.startswith("train_") or env_name == "railway_cliff_storm":
            train_env[s_idx:e_idx] = 0.095 if env_name.startswith("train_") else 0.11

        if env_name.startswith(("coldroom_", "laundry_", "ferry_", "lighthouse_", "pool_", "zmb_", "anl_", "sch_", "cav_")):
            hum_env[s_idx:e_idx] = 0.075

    mood_env = _envelope_smooth(mood_env, 0.55, sample_rate)
    pad_env = _envelope_smooth(pad_env, 0.65, sample_rate)
    piano_env = _envelope_smooth(piano_env, 0.45, sample_rate)
    rain_env = _envelope_smooth(rain_env, 0.45, sample_rate)
    train_env = _envelope_smooth(train_env, 0.50, sample_rate)
    hum_env = _envelope_smooth(hum_env, 0.55, sample_rate)
    mech_hum = _smooth_lowpass((0.55 * np.sin(2.0 * np.pi * 64.0 * t) + 0.35 * np.sin(2.0 * np.pi * 128.0 * t)).astype(np.float32), 0.04) * (
        0.72 + 0.28 * np.sin(2.0 * np.pi * 0.35 * t)
    )

    # Gentle fade-in (0.8s) and outro fade-out (1.4s)
    fade_in_n = min(n, int(0.8 * sample_rate))
    fade_out_n = min(n, int(1.4 * sample_rate))
    if fade_in_n > 0:
        fade_in = np.linspace(0.0, 1.0, fade_in_n, dtype=np.float32)
        mood_env[:fade_in_n] *= fade_in
        piano_env[:fade_in_n] *= fade_in
        rain_env[:fade_in_n] *= fade_in
        train_env[:fade_in_n] *= fade_in
        hum_env[:fade_in_n] *= fade_in
    if fade_out_n > 0:
        fade_out = np.linspace(1.0, 0.0, fade_out_n, dtype=np.float32)
        mood_env[-fade_out_n:] *= fade_out
        piano_env[-fade_out_n:] *= fade_out
        rain_env[-fade_out_n:] *= fade_out
        train_env[-fade_out_n:] *= fade_out
        hum_env[-fade_out_n:] *= fade_out

    left = (
        (0.32 * drone + 0.18 * wind_l + pad * pad_env) * mood_env
        + piano_l * piano_env
        + rain_l * rain_env
        + train_rumble * train_env
        + mech_hum * hum_env
    )
    right = (
        (0.32 * np.roll(drone, 120) + 0.18 * wind_r + pad * pad_env * 0.92) * mood_env
        + piano_r * piano_env
        + rain_r * rain_env
        + np.roll(train_rumble, 45) * train_env
        + np.roll(mech_hum, 65) * hum_env
    )

    stereo = np.stack([left, right], axis=1).astype(np.float32)
    return stereo


def _wood_knock(sample_rate: int, pitch_scale: float = 1.0, strength: float = 1.0) -> np.ndarray:
    """Single realistic muffled wooden door knock."""
    dur = 0.34
    n = int(dur * sample_rate)
    t = np.arange(n, dtype=np.float32) / float(sample_rate)
    rng = np.random.default_rng(int(1000 * pitch_scale))

    # Crisp transient wood tap
    tap = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 145.0)
    tap = _smooth_lowpass(tap, 0.08)

    # Resonant wood cavity modes
    f1 = 145.0 * pitch_scale
    f2 = 360.0 * pitch_scale
    f3 = 68.0 * pitch_scale
    body = (
        0.55 * np.sin(2.0 * np.pi * f1 * t) * np.exp(-t * 28.0)
        + 0.28 * np.sin(2.0 * np.pi * f2 * t) * np.exp(-t * 42.0)
        + 0.35 * np.sin(2.0 * np.pi * f3 * t) * np.exp(-t * 18.0)
    )
    attack = np.minimum(1.0, t / 0.002)
    mono = (0.45 * tap + 0.75 * body) * attack * strength
    return mono.astype(np.float32)


def _to_stereo_pan(mono: np.ndarray, pan: float = 0.0) -> np.ndarray:
    """Convert mono signal to stereo with pan in [-1, 1]."""
    angle = (pan + 1.0) * 0.25 * np.pi
    l_gain = float(np.cos(angle))
    r_gain = float(np.sin(angle))
    return np.stack([mono * l_gain, mono * r_gain], axis=1).astype(np.float32)


def generate_sfx(name: str, sample_rate: int = SAMPLE_RATE) -> np.ndarray | None:
    """Generate a named procedural horror SFX clip as stereo float32."""
    if not name or name == "none":
        return None

    if name in ("midnight_chime", "bell"):
        dur = 3.2
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        partials = [
            (220.0, 1.0, 1.3),
            (325.6, 0.65, 1.8),
            (464.2, 0.45, 2.3),
            (653.4, 0.30, 3.1),
            (110.0, 0.55, 1.0),
        ]
        mono = np.zeros(n, dtype=np.float32)
        for freq, amp, decay in partials:
            mono += amp * np.sin(2.0 * np.pi * freq * t) * np.exp(-t * decay)
        mono *= np.minimum(1.0, t / 0.012) * 0.34
        # Slight stereo shimmer delay
        stereo = np.stack([mono, np.roll(mono, int(0.012 * sample_rate)) * 0.94], axis=1)
        return stereo.astype(np.float32)

    if name == "knock_2":
        k1 = _wood_knock(sample_rate, pitch_scale=1.0, strength=0.85)
        k2 = _wood_knock(sample_rate, pitch_scale=0.96, strength=0.92)
        gap = int(0.55 * sample_rate)
        buf = np.zeros(gap + len(k2), dtype=np.float32)
        buf[: len(k1)] += k1
        buf[gap : gap + len(k2)] += k2
        return _to_stereo_pan(buf * 0.72, pan=0.18)

    if name == "knock_3":
        k1 = _wood_knock(sample_rate, pitch_scale=1.0, strength=0.85)
        k2 = _wood_knock(sample_rate, pitch_scale=0.95, strength=0.95)
        k3 = _wood_knock(sample_rate, pitch_scale=0.88, strength=1.15)
        gap = int(0.45 * sample_rate)
        # Add 50Hz sub-thud on 3rd knock
        t3 = np.arange(int(0.65 * sample_rate), dtype=np.float32) / float(sample_rate)
        sub = 0.55 * np.sin(2.0 * np.pi * 50.0 * t3) * np.exp(-t3 * 7.0)
        buf = np.zeros(2 * gap + max(len(k3), len(sub)), dtype=np.float32)
        buf[: len(k1)] += k1
        buf[gap : gap + len(k2)] += k2
        buf[2 * gap : 2 * gap + len(k3)] += k3
        buf[2 * gap : 2 * gap + len(sub)] += sub
        return _to_stereo_pan(buf * 0.75, pan=-0.12)

    if name == "knock_2_silence":
        k1 = _wood_knock(sample_rate, pitch_scale=0.98, strength=0.85)
        k2 = _wood_knock(sample_rate, pitch_scale=0.93, strength=0.88)
        gap = int(0.85 * sample_rate)
        buf = np.zeros(gap + len(k2), dtype=np.float32)
        buf[: len(k1)] += k1
        buf[gap : gap + len(k2)] += k2
        return _to_stereo_pan(buf * 0.72, pan=0.1)

    if name == "heartbeat":
        dur = 3.5
        n = int(dur * sample_rate)
        buf = np.zeros(n, dtype=np.float32)

        def _beat(freq_start: float, amp: float, length_s: float) -> np.ndarray:
            bn = int(length_s * sample_rate)
            bt = np.arange(bn, dtype=np.float32) / float(sample_rate)
            freq = freq_start - 14.0 * (bt / length_s)
            phase = 2.0 * np.pi * np.cumsum(freq) / float(sample_rate)
            return amp * np.sin(phase) * np.exp(-bt * 16.0) * np.minimum(1.0, bt / 0.008)

        lub = _beat(58.0, 0.75, 0.24)
        dub = _beat(50.0, 0.58, 0.24)
        for beat_t in (0.0, 0.95, 1.9, 2.8):
            idx = int(beat_t * sample_rate)
            if idx + len(lub) < n:
                buf[idx : idx + len(lub)] += lub
            idx2 = idx + int(0.22 * sample_rate)
            if idx2 + len(dub) < n:
                buf[idx2 : idx2 + len(dub)] += dub
        return _to_stereo_pan(buf * 0.68, pan=0.0)

    if name == "stinger":
        dur = 2.6
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        # Sharp close-up loud knock right at t=0
        knock = _wood_knock(sample_rate, pitch_scale=0.82, strength=1.25)
        # Sub drop 95Hz -> 28Hz starting at t=0.05s
        freq = 28.0 + 67.0 * np.exp(-t * 3.8)
        phase = 2.0 * np.pi * np.cumsum(freq) / float(sample_rate)
        sub_drop = 0.75 * np.sin(phase) * np.exp(-t * 1.4)
        # Eerie dissonant metallic shimmer
        shimmer = (
            0.16 * np.sin(2.0 * np.pi * 987.7 * t)
            + 0.16 * np.sin(2.0 * np.pi * 1046.5 * t)
            + 0.12 * np.sin(2.0 * np.pi * 1480.0 * t)
        ) * np.exp(-t * 1.9) * np.minimum(1.0, t / 0.03)
        mono = sub_drop + shimmer
        mono[: len(knock)] += knock
        stereo = np.stack([mono, np.roll(mono, 90) * 0.95], axis=1)
        return (stereo * 0.72).astype(np.float32)

    if name == "creak":
        dur = 2.4
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        # Frequency-modulated pulse train mimicking sticky wooden hinge friction
        rate_hz = 28.0 + 18.0 * np.sin(2.0 * np.pi * 1.7 * t) - 10.0 * (t / dur)
        phase = 2.0 * np.pi * np.cumsum(np.maximum(8.0, rate_hz)) / float(sample_rate)
        pulses = np.tanh(3.5 * np.sin(phase)) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 420.0 * t))
        body = pulses * np.sin(np.pi * t / dur) ** 0.7
        tail = 0.25 * np.sin(2.0 * np.pi * 58.0 * t) * np.exp(-t * 1.6)
        mono = _smooth_lowpass(body, 0.05) * 0.55 + tail * 0.35
        return _to_stereo_pan(mono * 0.65, pan=-0.25)

    if name == "shovel_dig":
        dur = 1.4
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(108)
        grit = rng.standard_normal(n).astype(np.float32)
        scrape = _smooth_lowpass(grit, 0.14) * np.exp(-((t - 0.22) / 0.16) ** 2) * 0.85
        scrape += _smooth_lowpass(grit, 0.08) * np.exp(-((t - 0.58) / 0.20) ** 2) * 0.65
        thud = 0.55 * np.sin(2.0 * np.pi * 68.0 * t) * np.exp(-t * 5.2)
        mono = scrape + thud
        return _to_stereo_pan(mono * 0.65, pan=-0.15)

    if name == "crickets_night":
        dur = 2.8
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        pulse = np.maximum(0.0, np.sin(2.0 * np.pi * 16.0 * t)) * (0.5 + 0.5 * np.sin(2.0 * np.pi * 1.8 * t))
        chirp = (
            0.28 * np.sin(2.0 * np.pi * 4320.0 * t)
            + 0.18 * np.sin(2.0 * np.pi * 4680.0 * t)
        ) * pulse * np.sin(np.pi * t / dur) ** 0.5
        return _to_stereo_pan(chirp * 0.38, pan=0.22)

    if name == "thunder_distant":
        dur = 3.2
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(77)
        noise = rng.standard_normal(n).astype(np.float32)
        rumble = _smooth_lowpass(noise, 0.008) * 5.5
        sub = 0.45 * np.sin(2.0 * np.pi * 42.0 * t)
        env = np.minimum(1.0, t / 0.18) * np.exp(-t * 0.72)
        mono = (rumble + sub) * env
        return _to_stereo_pan(mono * 0.78, pan=0.08)

    if name == "thunder_crack":
        dur = 3.6
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(88)
        noise = rng.standard_normal(n).astype(np.float32)
        crack = _smooth_lowpass(noise, 0.25) * np.exp(-t * 16.0) * 1.4
        rumble = _smooth_lowpass(noise, 0.007) * 6.5 * np.minimum(1.0, t / 0.08) * np.exp(-t * 0.65)
        sub = 0.60 * np.sin(2.0 * np.pi * 38.0 * t) * np.minimum(1.0, t / 0.05) * np.exp(-t * 0.85)
        mono = crack + rumble + sub
        stereo = np.stack([mono, np.roll(mono, int(0.018 * sample_rate)) * 0.94], axis=1)
        return (stereo * 0.80).astype(np.float32)

    if name == "radio_burst":
        dur = 1.1
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(142)
        squelch_on = 0.42 * np.sin(2.0 * np.pi * 1220.0 * t) * np.exp(-((t - 0.04) / 0.022) ** 2)
        squelch_off = 0.36 * np.sin(2.0 * np.pi * 980.0 * t) * np.exp(-((t - 0.98) / 0.025) ** 2)
        raw_n = rng.standard_normal(n).astype(np.float32)
        bp = _smooth_lowpass(raw_n, 0.35) - _smooth_lowpass(raw_n, 0.04)
        burst_env = np.where((t > 0.08) & (t < 0.94), 0.72, 0.08).astype(np.float32)
        mono = squelch_on + squelch_off + bp * burst_env * 0.62
        return _to_stereo_pan(mono * 0.72, pan=0.14)

    if name == "glass_shatter":
        dur = 1.8
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(313)
        raw_n = rng.standard_normal(n).astype(np.float32)
        wind = _smooth_lowpass(raw_n, 0.015) * 4.5 * np.minimum(1.0, t / 0.08) * np.exp(-t * 1.1)
        thud = 0.75 * np.sin(2.0 * np.pi * 64.0 * t) * np.exp(-t * 11.0)
        shards = np.zeros(n, dtype=np.float32)
        for s_t, freq in [(0.02, 3150.0), (0.05, 4420.0), (0.09, 5780.0), (0.14, 6910.0), (0.21, 3890.0), (0.28, 7650.0)]:
            dt = np.maximum(0.0, t - s_t)
            gate = (t >= s_t).astype(np.float32)
            shards += 0.24 * np.sin(2.0 * np.pi * freq * dt) * np.exp(-dt * 18.0) * gate
        mono = wind + thud + shards + (raw_n * np.exp(-t * 9.0) * 0.35)
        stereo = np.stack([mono, np.roll(mono, 45) * 0.92], axis=1)
        return (stereo * 0.76).astype(np.float32)

    # --- Season 2 Horror Foley & Atmosphere SFX ---
    if name == "object_drop":
        dur = 1.25
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(401)
        noise = rng.standard_normal(n).astype(np.float32)
        mono = np.zeros(n, dtype=np.float32)
        for hit_t, amp, f0 in [(0.0, 1.0, 128.0), (0.19, 0.48, 165.0), (0.33, 0.22, 198.0)]:
            dt = np.maximum(0.0, t - hit_t)
            gate = (t >= hit_t).astype(np.float32)
            thud = (0.68 * np.sin(2.0 * np.pi * f0 * dt) + 0.32 * np.sin(2.0 * np.pi * (f0 * 2.4) * dt)) * np.exp(-dt * 24.0)
            clack = _smooth_lowpass(noise, 0.20) * np.exp(-dt * 65.0) * 0.55
            mono += (thud + clack) * gate * amp
        return _to_stereo_pan(mono * 0.80, pan=-0.16)

    if name == "metal_drop":
        dur = 1.6
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(402)
        noise = rng.standard_normal(n).astype(np.float32)
        mono = np.zeros(n, dtype=np.float32)
        for hit_t, amp in [(0.0, 1.0), (0.16, 0.52), (0.29, 0.28), (0.41, 0.15)]:
            dt = np.maximum(0.0, t - hit_t)
            gate = (t >= hit_t).astype(np.float32)
            ring = (
                0.35 * np.sin(2.0 * np.pi * 1140.0 * dt) * np.exp(-dt * 7.5)
                + 0.28 * np.sin(2.0 * np.pi * 2380.0 * dt) * np.exp(-dt * 11.0)
                + 0.22 * np.sin(2.0 * np.pi * 3890.0 * dt) * np.exp(-dt * 14.0)
                + 0.40 * np.sin(2.0 * np.pi * 190.0 * dt) * np.exp(-dt * 22.0)
            )
            clink = (_smooth_lowpass(noise, 0.35) - _smooth_lowpass(noise, 0.08)) * np.exp(-dt * 42.0) * 0.45
            mono += (ring + clink) * gate * amp
        return _to_stereo_pan(mono * 0.78, pan=0.20)

    if name == "radio_static":
        dur = 1.45
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(403)
        raw_n = rng.standard_normal(n).astype(np.float32)
        bp = _smooth_lowpass(raw_n, 0.30) - _smooth_lowpass(raw_n, 0.045)
        pops = (rng.random(n) > 0.994).astype(np.float32) * rng.uniform(-0.85, 0.85, size=n).astype(np.float32)
        env = np.minimum(1.0, t / 0.04) * np.minimum(1.0, (dur - t) / 0.08)
        sq1 = 0.45 * np.sin(2.0 * np.pi * 1480.0 * t) * np.exp(-((t - 0.05) / 0.020) ** 2)
        sq2 = 0.42 * np.sin(2.0 * np.pi * 1120.0 * t) * np.exp(-((t - (dur - 0.09)) / 0.025) ** 2)
        mono = (bp * 0.72 + pops * 0.40) * env + sq1 + sq2
        return _to_stereo_pan(mono * 0.72, pan=0.14)

    if name == "door_slam":
        dur = 1.65
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(404)
        noise = rng.standard_normal(n).astype(np.float32)
        sub = 0.88 * np.sin(2.0 * np.pi * (44.0 + 36.0 * np.exp(-t * 14.0)) * t) * np.exp(-t * 4.5)
        crack = _smooth_lowpass(noise, 0.16) * np.exp(-t * 22.0) * 1.15
        rattle = _smooth_lowpass(noise, 0.08) * np.exp(-((t - 0.12) / 0.07) ** 2) * 0.55
        mono = (sub + crack + rattle) * np.minimum(1.0, t / 0.004)
        mono = np.tanh(mono * 0.72) * 0.85
        stereo = np.stack([mono, np.roll(mono, 32) * 0.94], axis=1)
        return stereo.astype(np.float32)

    if name == "knock_glass":
        dur = 1.65
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(405)
        noise = rng.standard_normal(n).astype(np.float32)
        mono = np.zeros(n, dtype=np.float32)
        for hit_t, f0, amp in [(0.0, 620.0, 0.92), (0.34, 605.0, 0.96), (0.68, 590.0, 1.08)]:
            dt = np.maximum(0.0, t - hit_t)
            gate = (t >= hit_t).astype(np.float32)
            tap = (
                0.55 * np.sin(2.0 * np.pi * f0 * dt) * np.exp(-dt * 42.0)
                + 0.36 * np.sin(2.0 * np.pi * (f0 * 2.18) * dt) * np.exp(-dt * 55.0)
                + 0.25 * _smooth_lowpass(noise, 0.25) * np.exp(-dt * 120.0)
            )
            mono += tap * gate * amp
        return _to_stereo_pan(mono * 0.78, pan=-0.26)

    if name in ("footsteps_wet", "footsteps_run"):
        is_run = name == "footsteps_run"
        step_times = [0.0, 0.24, 0.47, 0.70, 0.92, 1.14] if is_run else [0.0, 0.52, 1.05, 1.58]
        dur = step_times[-1] + 0.45
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(406 if is_run else 407)
        noise = rng.standard_normal(n).astype(np.float32)
        left = np.zeros(n, dtype=np.float32)
        right = np.zeros(n, dtype=np.float32)
        for idx, st in enumerate(step_times):
            dt = np.maximum(0.0, t - st)
            gate = (t >= st).astype(np.float32)
            thud = 0.65 * np.sin(2.0 * np.pi * (78.0 if is_run else 64.0) * dt) * np.exp(-dt * 24.0)
            splash_rate = 28.0 if is_run else 16.0
            splash = (_smooth_lowpass(noise, 0.28) - _smooth_lowpass(noise, 0.05)) * np.exp(-dt * splash_rate) * (0.45 if is_run else 0.72)
            step_sig = (thud + splash) * gate * (0.92 if idx % 2 == 0 else 0.78)
            pan = -0.18 if idx % 2 == 0 else 0.18
            ang = (pan + 1.0) * 0.25 * np.pi
            left += step_sig * float(np.cos(ang))
            right += step_sig * float(np.sin(ang))
        return (np.stack([left, right], axis=1) * 0.76).astype(np.float32)

    if name == "zombie_groan":
        dur = 2.4
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(408)
        f0 = 76.0 - 18.0 * (t / dur) + 6.0 * np.sin(2.0 * np.pi * 3.1 * t)
        phase = 2.0 * np.pi * np.cumsum(f0) / float(sample_rate)
        vocal = np.tanh(2.8 * np.sin(phase) + 1.1 * np.sin(2.0 * phase) + 0.7 * np.sin(3.0 * phase))
        rasp = (_smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.12) - _smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.02))
        env = np.minimum(1.0, t / 0.25) * np.exp(-((t - 0.85) / 0.95) ** 2)
        mono = (_smooth_lowpass(vocal, 0.06) * 0.65 + rasp * 0.45) * env
        echo = np.roll(mono, int(0.14 * sample_rate)) * 0.35
        echo[: int(0.14 * sample_rate)] = 0.0
        stereo = np.stack([mono + echo * 0.3, np.roll(mono, 60) + echo * 0.7], axis=1)
        return (np.tanh(stereo * 0.78) * 0.78).astype(np.float32)

    if name == "school_bell_eerie":
        dur = 3.0
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        # Rapid metallic clapper tremor decaying into haunting detuned ring
        clapper = (0.55 + 0.45 * np.sin(2.0 * np.pi * 17.5 * t)) * (t < 1.35).astype(np.float32) + np.exp(-np.maximum(0.0, t - 1.35) * 1.9) * (t >= 1.35).astype(np.float32)
        bell = (
            0.48 * np.sin(2.0 * np.pi * 688.0 * t)
            + 0.34 * np.sin(2.0 * np.pi * 1342.0 * t)
            + 0.24 * np.sin(2.0 * np.pi * 2065.0 * t)
            + 0.20 * np.sin(2.0 * np.pi * 344.0 * t)
        )
        mono = bell * clapper * np.minimum(1.0, t / 0.02) * 0.44
        stereo = np.stack([mono, np.roll(mono, int(0.016 * sample_rate)) * 0.92], axis=1)
        return stereo.astype(np.float32)

    if name == "ritual_drum":
        dur = 2.6
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        mono = np.zeros(n, dtype=np.float32)
        # Deep Vietnamese temple drum (tùng) + hollow wooden clapper (mõ gỗ: cắc)
        for dt0, amp in [(0.0, 1.0), (0.95, 0.92), (1.75, 1.12)]:
            dt = np.maximum(0.0, t - dt0)
            gate = (t >= dt0).astype(np.float32)
            freq = 64.0 + 28.0 * np.exp(-dt * 12.0)
            ph = 2.0 * np.pi * np.cumsum(freq) / float(sample_rate)
            mono += 0.72 * np.sin(ph) * np.exp(-dt * 3.8) * gate * amp
        for ct0, amp in [(0.45, 0.65), (1.35, 0.70)]:
            dt = np.maximum(0.0, t - ct0)
            gate = (t >= ct0).astype(np.float32)
            clack = (0.55 * np.sin(2.0 * np.pi * 490.0 * dt) + 0.35 * np.sin(2.0 * np.pi * 965.0 * dt)) * np.exp(-dt * 32.0)
            mono += clack * gate * amp
        stereo = np.stack([mono, np.roll(mono, 75) * 0.94], axis=1)
        return (stereo * 0.76).astype(np.float32)

    if name == "camera_glitch":
        dur = 0.85
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(409)
        raw_n = rng.standard_normal(n).astype(np.float32)
        buzz = 0.45 * np.tanh(3.2 * np.sin(2.0 * np.pi * 60.0 * t)) * np.exp(-t * 2.8)
        tear = (_smooth_lowpass(raw_n, 0.42) - _smooth_lowpass(raw_n, 0.06)) * (0.5 + 0.5 * np.sign(np.sin(2.0 * np.pi * 24.0 * t))) * np.exp(-t * 3.2)
        chirp = 0.32 * np.sin(2.0 * np.pi * (1800.0 * np.exp(-t * 5.0)) * t) * np.exp(-t * 5.5)
        mono = (buzz + tear * 0.85 + chirp) * np.minimum(1.0, t / 0.008)
        return _to_stereo_pan(mono * 0.72, pan=0.05)

    if name == "whisper_eerie":
        dur = 2.2
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(410)
        raw_n = rng.standard_normal(n).astype(np.float32)
        sibilance = _smooth_lowpass(raw_n, 0.35) - _smooth_lowpass(raw_n, 0.05)
        syllables = (0.30 + 0.70 * np.maximum(0.0, np.sin(2.0 * np.pi * 2.9 * t))) * np.sin(np.pi * t / dur) ** 0.7
        mono = sibilance * syllables * 0.95
        # Swooshes eerily from left ear across to right ear
        pan_curve = np.linspace(-0.85, 0.85, n, dtype=np.float32)
        ang = (pan_curve + 1.0) * 0.25 * np.pi
        return (np.stack([mono * np.cos(ang), mono * np.sin(ang)], axis=1) * 0.62).astype(np.float32)

    if name == "heartbeat_fast":
        dur = 3.2
        n = int(dur * sample_rate)
        buf = np.zeros(n, dtype=np.float32)
        bn = int(0.18 * sample_rate)
        bt = np.arange(bn, dtype=np.float32) / float(sample_rate)
        lub = 0.82 * np.sin(2.0 * np.pi * np.cumsum(64.0 - 16.0 * (bt / 0.18)) / float(sample_rate)) * np.exp(-bt * 19.0) * np.minimum(1.0, bt / 0.006)
        dub = 0.64 * np.sin(2.0 * np.pi * np.cumsum(54.0 - 14.0 * (bt / 0.18)) / float(sample_rate)) * np.exp(-bt * 19.0) * np.minimum(1.0, bt / 0.006)
        for beat_t in (0.0, 0.46, 0.92, 1.38, 1.84, 2.30, 2.74):
            i1 = int(beat_t * sample_rate)
            i2 = i1 + int(0.16 * sample_rate)
            if i1 + bn < n:
                buf[i1 : i1 + bn] += lub
            if i2 + bn < n:
                buf[i2 : i2 + bn] += dub
        return _to_stereo_pan(buf * 0.74, pan=0.0)

    if name == "scream_distant":
        dur = 2.4
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(411)
        freq = 920.0 + 180.0 * np.sin(2.0 * np.pi * 5.2 * t) - 240.0 * (t / dur)
        ph = 2.0 * np.pi * np.cumsum(freq) / float(sample_rate)
        raw = (0.58 * np.sin(ph) + 0.28 * np.sin(2.0 * ph) + 0.22 * _smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.18))
        env = np.minimum(1.0, t / 0.16) * np.exp(-t * 1.35)
        mono = _smooth_lowpass(raw * env, 0.16) * 0.48
        d1 = np.roll(mono, int(0.22 * sample_rate)) * 0.42
        d1[: int(0.22 * sample_rate)] = 0.0
        stereo = np.stack([mono * 0.65 + d1 * 0.5, mono * 0.45 + d1 * 0.7], axis=1)
        return (stereo * 0.62).astype(np.float32)

    if name == "phone_vibrate":
        dur = 1.85
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        buzz = (0.55 * np.sin(2.0 * np.pi * 155.0 * t) + 0.35 * np.sin(2.0 * np.pi * 310.0 * t) + 0.20 * np.sin(2.0 * np.pi * 465.0 * t))
        gate = (((t > 0.05) & (t < 0.48)) | ((t > 0.85) & (t < 1.28))).astype(np.float32)
        gate = _envelope_smooth(gate, 0.015, sample_rate)
        return _to_stereo_pan(buzz * gate * 0.55, pan=0.22)

    if name == "phone_ring_eerie":
        dur = 2.6
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        trill = (0.5 + 0.5 * np.sin(2.0 * np.pi * 20.0 * t)) * (
            0.52 * np.sin(2.0 * np.pi * 880.0 * t) + 0.48 * np.sin(2.0 * np.pi * 1108.7 * t)
        )
        gate = (((t > 0.04) & (t < 0.85)) | ((t > 1.35) & (t < 2.15))).astype(np.float32)
        gate = _envelope_smooth(gate, 0.018, sample_rate)
        mono = trill * gate * 0.40
        echo = np.roll(mono, int(0.16 * sample_rate)) * 0.38
        echo[: int(0.16 * sample_rate)] = 0.0
        return np.stack([mono + echo * 0.3, mono * 0.85 + echo * 0.6], axis=1).astype(np.float32)

    return None


def decode_audio_to_stereo_f32(path: str | Path, sample_rate: int = SAMPLE_RATE) -> np.ndarray:
    """Decode any audio file (e.g. TTS MP3) to 48kHz stereo float32 using ffmpeg."""
    cmd = [
        "ffmpeg",
        "-v",
        "error",
        "-i",
        str(path),
        "-f",
        "f32le",
        "-acodec",
        "pcm_f32le",
        "-ac",
        "2",
        "-ar",
        str(sample_rate),
        "pipe:1",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    arr = np.frombuffer(proc.stdout, dtype=np.float32)
    if len(arr) % 2 != 0:
        arr = arr[:-1]
    return arr.reshape(-1, 2).copy()


def active_speech_rms_normalize(
    arr: np.ndarray,
    target_rms: float = 0.215,
    sample_rate: int = SAMPLE_RATE,
    max_gain: float = 14.0,
) -> np.ndarray:
    """Normalize stereo f32 speech using active 20ms frames and soft tanh limiting."""
    if len(arr) == 0:
        return arr
    mono = 0.5 * (arr[:, 0] + arr[:, 1])
    hop = max(1, sample_rate // 50)
    usable = (len(mono) // hop) * hop
    if usable >= hop:
        frames = mono[:usable].reshape(-1, hop)
        f_rms = np.sqrt(np.mean(frames ** 2, axis=1))
        thresh = max(0.012, 0.15 * float(np.max(f_rms)))
        active_mask = f_rms > thresh
        active_samples = frames[active_mask].ravel() if np.any(active_mask) else mono
    else:
        active_samples = mono
    active_rms = float(np.sqrt(np.mean(active_samples ** 2)))
    if active_rms < 1e-6:
        return arr.astype(np.float32)
    gain = min(max_gain, target_rms / active_rms)
    scaled = np.tanh((arr * gain) / 0.90) * 0.90
    return scaled.astype(np.float32)


def _normalize_voice(voice: np.ndarray, target_rms: float = 0.20, sample_rate: int = SAMPLE_RATE) -> np.ndarray:
    """Normalize scene voiceover using active 20ms speech frames so pauses do not skew loudness."""
    return active_speech_rms_normalize(voice, target_rms=target_rms, sample_rate=sample_rate, max_gain=4.5)


def mix_master_audio(
    scene_audio_specs: list[dict[str, Any]],
    total_sec: float,
    out_wav_path: str | Path,
    sample_rate: int = SAMPLE_RATE,
) -> Path:
    """Mix expressive TTS dialogue, dynamic horror score/ambience, and speech-envelope sidechain ducking."""
    n = int(round(total_sec * sample_rate))
    voice_bus = np.zeros((n, 2), dtype=np.float32)
    sfx_bus = np.zeros((n, 2), dtype=np.float32)

    for sc in scene_audio_specs:
        start_sec = float(sc["start_sec"])
        lead_pause = float(sc.get("lead_pause", 0.25))
        j_cut_sec = float(sc.get("j_cut_sec", 0.0))

        # Preserve per-line acting dynamics (whisper vs urgent) and stereo pan; guard only true peaks
        tts_path = sc.get("tts_path")
        if tts_path and Path(tts_path).exists():
            clip = decode_audio_to_stereo_f32(tts_path, sample_rate)
            peak = float(np.max(np.abs(clip))) if len(clip) > 0 else 0.0
            if peak > 0.94:
                clip = clip * (0.94 / peak)
            v_start = max(0, int(round((start_sec + lead_pause - j_cut_sec) * sample_rate)))
            v_end = min(n, v_start + len(clip))
            if v_end > v_start:
                voice_bus[v_start:v_end] += clip[: v_end - v_start]

        # Place primary scene SFX
        sfx_name = sc.get("sfx", "none")
        sfx_clip = generate_sfx(sfx_name, sample_rate)
        if sfx_clip is not None:
            if sfx_name == "stinger":
                offset = 0.32
            elif sfx_name == "midnight_chime":
                offset = 0.08
            else:
                offset = 0.14
            s_start = max(0, int(round((start_sec + offset) * sample_rate)))
            s_end = min(n, s_start + len(sfx_clip))
            if s_end > s_start:
                sfx_bus[s_start:s_end] += sfx_clip[: s_end - s_start]

        # Place optional timed multi-SFX foley events within the scene (e.g. drop -> radio -> door_slam)
        for ev in sc.get("sfx_events") or []:
            ev_name = str(ev.get("sfx") or "none")
            ev_clip = generate_sfx(ev_name, sample_rate)
            if ev_clip is not None:
                at_sec = float(ev.get("at_sec", 0.4))
                ev_start = max(0, int(round((start_sec + at_sec) * sample_rate)))
                ev_end = min(n, ev_start + len(ev_clip))
                if ev_end > ev_start:
                    sfx_bus[ev_start:ev_end] += ev_clip[: ev_end - ev_start] * float(ev.get("gain", 0.95))

    bgm_bus = generate_horror_bgm(total_sec, scene_audio_specs, sample_rate)
    if len(bgm_bus) != n:
        bgm_bus = bgm_bus[:n]

    # Real speech-envelope sidechain ducking: music/rain breathes up during pauses & down during speech
    speech_abs = 0.5 * (np.abs(voice_bus[:, 0]) + np.abs(voice_bus[:, 1]))
    speech_env = _envelope_smooth(speech_abs, 0.22, sample_rate)
    activity = np.clip((speech_env - 0.014) / 0.045, 0.0, 1.0)
    duck_env = (0.86 - 0.60 * activity).astype(np.float32)[:, None]

    mix = voice_bus + bgm_bus * duck_env + sfx_bus * 0.88

    # Soft master limiter to prevent any harsh clipping while keeping punch
    mix = np.tanh(mix * 0.93) / np.tanh(0.93) * 0.93
    pcm16 = np.clip(mix * 32767.0, -32768.0, 32767.0).astype("<i2")

    out_path = Path(out_wav_path)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm16.tobytes())

    return out_path
