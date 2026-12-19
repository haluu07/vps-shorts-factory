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
    rain_l = (_smooth_lowpass(noise_l, 0.22) - _smooth_lowpass(noise_l, 0.03)) * rain_swell
    rain_r = (_smooth_lowpass(noise_r, 0.22) - _smooth_lowpass(noise_r, 0.03)) * (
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
            rain_env[s_idx:e_idx] = 0.065 if env_name in _INTERIOR_ENV_NAMES else 0.14

        if env_name.startswith("train_") or env_name == "railway_cliff_storm":
            train_env[s_idx:e_idx] = 0.095 if env_name.startswith("train_") else 0.11

        if env_name.startswith(("coldroom_", "laundry_", "ferry_", "lighthouse_", "pool_")):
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

    # --- Vietnamese Urban Short Street SFX ---
    if name == "app_ting":
        # Bright iconic ride-hailing double-chime "TING-TING!"
        n = int(0.85 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        mono = np.zeros(n, dtype=np.float32)
        for onset, f0 in [(0.02, 1174.66), (0.19, 1567.98)]:
            dt = np.maximum(0.0, t - onset)
            gate = (t >= onset).astype(np.float32)
            env = np.minimum(1.0, dt / 0.004) * np.exp(-dt * 8.5) * gate
            mono += (0.75 * np.sin(2.0 * np.pi * f0 * dt) + 0.25 * np.sin(2.0 * np.pi * f0 * 2.0 * dt)) * env
        stereo = np.stack([mono, np.roll(mono, 24)], axis=1)
        return (stereo * 0.62).astype(np.float32)

    if name in ("dieu_cay", "dieu_cay_rit"):
        # Authentic playful Vietnamese bamboo water pipe ("rọc-rọc-rọc... rít... phù!")
        n = int(1.35 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(771)
        bub = np.zeros(n, dtype=np.float32)
        # Rapid water-bubble glugs inside bamboo tube (0.04s .. 0.72s)
        for k in range(11):
            onset = 0.04 + k * 0.058 + (0.012 if k % 2 else 0.0)
            dt = np.maximum(0.0, t - onset)
            gate = (t >= onset).astype(np.float32)
            f = 280.0 + k * 24.0 + 260.0 * (1.0 - np.exp(-dt * 42.0))
            bub += 0.36 * np.sin(2.0 * np.pi * f * dt) * np.exp(-dt * 40.0) * gate
        # Subtle airy inhale resonance through bamboo tube
        air_gate = ((t >= 0.04) & (t < 0.76)).astype(np.float32)
        air_draw = _smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.055) * 1.4 * air_gate
        # Crisp gentle exhale "phù!" (0.78s .. 1.32s)
        whoosh_gate = (t >= 0.78).astype(np.float32)
        dt_w = np.maximum(0.0, t - 0.78)
        whoosh = _smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.032) * 2.6 * np.minimum(1.0, dt_w / 0.06) * np.exp(-dt_w * 4.5) * whoosh_gate
        mono = bub + air_draw * 0.45 + whoosh
        stereo = np.stack([mono, np.roll(mono, 20)], axis=1)
        return (stereo * 0.64).astype(np.float32)

    if name == "cash_ting":
        # Bright metallic cash-register / banking "KENG-TING!" chime
        n = int(0.95 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        mono = np.zeros(n, dtype=np.float32)
        for onset, freqs in [(0.02, [1318.5, 2637.0, 3951.0]), (0.16, [1760.0, 3520.0, 5280.0])]:
            dt = np.maximum(0.0, t - onset)
            gate = (t >= onset).astype(np.float32)
            env = np.minimum(1.0, dt / 0.003) * np.exp(-dt * 6.5) * gate
            for i_f, f0 in enumerate(freqs):
                mono += (0.55 / (i_f + 1)) * np.sin(2.0 * np.pi * f0 * dt) * env
        stereo = np.stack([mono, np.roll(mono, 18)], axis=1)
        return (stereo * 0.62).astype(np.float32)

    if name == "record_scratch":
        # Funny comic vinyl record-scratch halt ("két-xẹt!") for plot twists & jokes
        n = int(0.52 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(909)
        freq = 1250.0 * np.exp(-t * 5.5) + 210.0 * np.sin(2.0 * np.pi * 16.0 * t)
        phase = 2.0 * np.pi * np.cumsum(np.maximum(80.0, freq)) / float(sample_rate)
        env = np.minimum(1.0, t / 0.012) * np.minimum(1.0, (0.52 - t) / 0.05)
        grit = _smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.14) * 1.4
        mono = (0.62 * np.sin(phase) + 0.28 * np.sin(2.0 * phase) + grit * 0.35) * env
        stereo = np.stack([mono, np.roll(mono, 14)], axis=1)
        return (stereo * 0.56).astype(np.float32)

    if name == "vine_boom":
        # Viral punchy dramatic emphasis bass hit ("BÙM!")
        n = int(1.15 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        freq = 92.0 * np.exp(-t * 6.5) + 32.0
        phase = 2.0 * np.pi * np.cumsum(freq) / float(sample_rate)
        env = np.minimum(1.0, t / 0.006) * np.exp(-t * 3.1)
        mono = np.tanh((1.35 * np.sin(phase) + 0.45 * np.sin(2.0 * phase)) * env) * 0.85
        stereo = np.stack([mono, np.roll(mono, 16)], axis=1)
        return (stereo * 0.78).astype(np.float32)

    if name == "comic_pop":
        # Cute snappy bubble "PỐP!" when visual card / realization pops up
        n = int(0.28 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        f = 340.0 + 780.0 * (1.0 - np.exp(-t * 28.0))
        phase = 2.0 * np.pi * np.cumsum(f) / float(sample_rate)
        env = np.minimum(1.0, t / 0.005) * np.exp(-t * 22.0)
        mono = np.sin(phase) * env
        stereo = np.stack([mono, mono], axis=1)
        return (stereo * 0.58).astype(np.float32)

    if name == "motorbike_hum":
        # Gentle Vietnamese scooter engine cruise hum underneath riding dialogue
        n = int(3.8 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(412)
        env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (3.8 - t) / 0.45)
        f0 = 76.0 + 6.0 * np.sin(2.0 * np.pi * 0.45 * t)
        phase = 2.0 * np.pi * np.cumsum(f0) / float(sample_rate)
        eng = 0.45 * np.sin(phase) + 0.25 * np.sin(2.0 * phase) + 0.14 * np.sin(3.0 * phase)
        road = _smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.025) * 1.1
        mono = (eng * 0.55 + road * 0.35) * env
        stereo = np.stack([mono * 0.92, np.roll(mono, 28)], axis=1)
        return (stereo * 0.22).astype(np.float32)

    if name == "comic_crash":
        # Snappy comic prop crash / backdrop collapse "RẦM!"
        n = int(0.95 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(882)
        raw = rng.standard_normal(n).astype(np.float32)
        thud = 0.85 * np.sin(2.0 * np.pi * (110.0 * np.exp(-t * 10.0) + 42.0) * t) * np.exp(-t * 9.0)
        rattle = _smooth_lowpass(raw, 0.09) * 3.0 * np.exp(-t * 7.5)
        mono = thud + rattle
        stereo = np.stack([mono, np.roll(mono, 32) * 0.94], axis=1)
        return (stereo * 0.68).astype(np.float32)

    if name == "phone_buzz":
        # Urgent triple smartphone buzz "rè-rè-rè"
        n = int(1.1 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        mono = np.zeros(n, dtype=np.float32)
        for onset in (0.04, 0.34, 0.64):
            gate = ((t >= onset) & (t < onset + 0.20)).astype(np.float32)
            mono += (0.55 * np.sin(2.0 * np.pi * 165.0 * t) + 0.30 * np.sin(2.0 * np.pi * 330.0 * t)) * gate
        stereo = np.stack([mono, mono * 0.95], axis=1)
        return (stereo * 0.42).astype(np.float32)

    if name == "siren_far":
        # Distant police patrol siren chirp
        n = int(1.8 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        env = np.minimum(1.0, t / 0.18) * np.minimum(1.0, (1.8 - t) / 0.25)
        freq = 760.0 + 240.0 * np.sin(2.0 * np.pi * 2.2 * t)
        phase = 2.0 * np.pi * np.cumsum(freq) / float(sample_rate)
        mono = 0.35 * np.sin(phase) * env
        stereo = np.stack([mono * 0.8, np.roll(mono, 60)], axis=1)
        return (stereo * 0.44).astype(np.float32)

    if name == "slide_click":
        # Crisp presentation clicker "TÁCH!" + slick upward tonal slide swish
        n = int(0.35 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        click_hi = 0.72 * np.sin(2.0 * np.pi * 2450.0 * t) * np.exp(-t * 115.0)
        click_lo = 0.45 * np.sin(2.0 * np.pi * 920.0 * t) * np.exp(-t * 85.0)
        dt = np.maximum(0.0, t - 0.04)
        gate = (t >= 0.04).astype(np.float32)
        f_sw = 420.0 + 980.0 * (1.0 - np.exp(-dt * 12.0))
        ph_sw = 2.0 * np.pi * np.cumsum(f_sw) / float(sample_rate)
        swish = 0.24 * np.sin(ph_sw) * np.minimum(1.0, dt / 0.015) * np.exp(-dt * 14.0) * gate
        mono = click_hi + click_lo + swish
        stereo = np.stack([mono, np.roll(mono, 12) * 0.94], axis=1)
        return (stereo * 0.58).astype(np.float32)

    if name == "tape_rewind":
        # Snappy retro VHS / cassette fast-rewind zip + light tape hiss + mechanical stop click
        dur = 0.88
        n = int(dur * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        rng = np.random.default_rng(2025)
        u = np.clip(t / 0.78, 0.0, 1.0)
        freq = 360.0 + 1880.0 * (u ** 1.35) + 190.0 * np.sin(2.0 * np.pi * 24.0 * t)
        phase = 2.0 * np.pi * np.cumsum(freq) / float(sample_rate)
        sweep_gate = (t < 0.78).astype(np.float32)
        env = np.minimum(1.0, t / 0.03) * np.minimum(1.0, np.maximum(0.0, (0.78 - t) / 0.04)) * sweep_gate
        whir = (0.48 * np.sin(phase) + 0.22 * np.sin(2.0 * phase)) * env
        hiss = _smooth_lowpass(rng.standard_normal(n).astype(np.float32), 0.18) * 0.42 * env
        dt_c = np.maximum(0.0, t - 0.79)
        click_gate = (t >= 0.79).astype(np.float32)
        stop_click = (
            0.55 * np.sin(2.0 * np.pi * 1450.0 * dt_c) * np.exp(-dt_c * 95.0)
            + 0.42 * np.sin(2.0 * np.pi * 420.0 * dt_c) * np.exp(-dt_c * 70.0)
        ) * click_gate
        mono = whir + hiss + stop_click
        stereo = np.stack([mono, np.roll(mono, 18) * 0.94], axis=1)
        return (stereo * 0.56).astype(np.float32)

    if name == "impact_twist":
        # Crisp cinematic cliffhanger bass drop for Open Ending
        n = int(1.4 * sample_rate)
        t = np.arange(n, dtype=np.float32) / float(sample_rate)
        boom = 0.92 * np.sin(2.0 * np.pi * (88.0 * np.exp(-t * 3.8) + 34.0) * t) * np.exp(-t * 2.4)
        ping = 0.32 * np.sin(2.0 * np.pi * 1318.5 * t) * np.exp(-t * 5.0)
        mono = boom + ping
        stereo = np.stack([mono, np.roll(mono, 22)], axis=1)
        return (stereo * 0.72).astype(np.float32)

    return None


def generate_urban_bgm(
    total_sec: float,
    scene_audio_specs: list[dict[str, Any]],
    sample_rate: int = SAMPLE_RATE,
) -> np.ndarray:
    """Synthesize a crisp, lively Vietnamese urban lo-fi / investigative groove (ZERO horror vibe)."""
    n = max(1, int(round(total_sec * sample_rate)))
    t = np.arange(n, dtype=np.float32) / float(sample_rate)
    bpm = 104.0
    beat_sec = 60.0 / bpm
    step_sec = beat_sec / 2.0

    # Warm urban Rhodes electric piano progression (Dm9 - G13 - Cmaj9 - A7) + snappy tight bass
    chords = [
        [293.66, 349.23, 440.00, 523.25],  # Dm7
        [246.94, 329.63, 392.00, 493.88],  # G6
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 277.18, 329.63, 392.00],  # A7
    ]
    bass_roots = [73.42, 98.00, 65.41, 55.00]

    # Mood intensity envelope per scene
    mood_gain = np.full(n, 0.55, dtype=np.float32)
    tense_mask = np.zeros(n, dtype=np.float32)
    for sc in scene_audio_specs:
        s0 = max(0, int(round(float(sc.get("start_sec", 0.0)) * sample_rate)))
        s1 = min(n, int(round(float(sc.get("end_sec", 0.0)) * sample_rate)))
        if s1 <= s0:
            continue
        mood = sc.get("bgm_mood", "normal")
        if mood in ("tense", "climax"):
            mood_gain[s0:s1] = 0.78
            tense_mask[s0:s1] = 1.0
        elif mood == "silence":
            mood_gain[s0:s1] = 0.22
        else:
            mood_gain[s0:s1] = 0.54
    mood_gain = _envelope_smooth(mood_gain, 0.45, sample_rate)
    tense_mask = _envelope_smooth(tense_mask, 0.35, sample_rate)

    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    # Place soft Rhodes stabs + bouncy bass + crisp light hi-hat tick
    rng = np.random.default_rng(2026)
    total_steps = int(total_sec / step_sec) + 1
    for st in range(total_steps):
        onset_s = st * step_sec
        pos = int(round(onset_s * sample_rate))
        if pos >= n:
            break
        bar = (st // 8) % len(chords)
        sub = st % 8

        # Rhodes chord on beat 1 & syncopated beat 3.5
        if sub in (0, 5):
            dur_n = min(int(1.25 * sample_rate), n - pos)
            ts = np.arange(dur_n, dtype=np.float32) / float(sample_rate)
            env = np.minimum(1.0, ts / 0.015) * np.exp(-ts * 2.4)
            chord_sig = np.zeros(dur_n, dtype=np.float32)
            for freq in chords[bar]:
                chord_sig += np.sin(2.0 * np.pi * freq * ts) * 0.22
            chord_sig *= env * 0.16
            left[pos : pos + dur_n] += chord_sig * 0.92
            right[pos : pos + dur_n] += chord_sig * 1.05

        # Tight warm bass pluck on 0, 3, 4, 6
        if sub in (0, 3, 4, 6):
            dur_n = min(int(0.32 * sample_rate), n - pos)
            ts = np.arange(dur_n, dtype=np.float32) / float(sample_rate)
            env = np.minimum(1.0, ts / 0.008) * np.exp(-ts * 7.5)
            bf = bass_roots[bar] * (1.5 if sub == 6 else 1.0)
            b_sig = (0.75 * np.sin(2.0 * np.pi * bf * ts) + 0.25 * np.sin(2.0 * np.pi * bf * 2.0 * ts)) * env * 0.20
            left[pos : pos + dur_n] += b_sig
            right[pos : pos + dur_n] += b_sig

        # Crisp soft lo-fi rim / hi-hat pulse
        if sub in (0, 2, 4, 6):
            dur_n = min(int(0.06 * sample_rate), n - pos)
            ts = np.arange(dur_n, dtype=np.float32) / float(sample_rate)
            if sub in (2, 6):
                # Rim tap
                hit = np.sin(2.0 * np.pi * 880.0 * ts) * np.exp(-ts * 75.0) * 0.09
            else:
                # Soft kick thump
                hit = np.sin(2.0 * np.pi * (95.0 * np.exp(-ts * 32.0) + 42.0) * ts) * np.exp(-ts * 26.0) * 0.16
            left[pos : pos + dur_n] += hit
            right[pos : pos + dur_n] += hit

    # Add subtle investigative synth pulse when tense/climax
    pulse = np.sin(2.0 * np.pi * 110.0 * t) * (0.5 + 0.5 * np.sin(2.0 * np.pi * (bpm / 30.0) * t)) * 0.08 * tense_mask
    left = (left + pulse) * mood_gain
    right = (right + pulse) * mood_gain
    return np.stack([left, right], axis=1).astype(np.float32)


def generate_doc_warm_bgm(
    total_sec: float,
    scene_audio_specs: list[dict[str, Any]],
    sample_rate: int = SAMPLE_RATE,
) -> np.ndarray:
    """Warm, nostalgic felt-piano & soft lush pad score for streamer biography documentaries."""
    n = int(round(total_sec * sample_rate))
    if n <= 0:
        return np.zeros((0, 2), dtype=np.float32)

    left = np.zeros(n, dtype=np.float32)
    right = np.zeros(n, dtype=np.float32)

    # Smooth mood gain envelope: gentle on narration, warmer/fuller on emotional/wedding/climax beats
    raw_mood = np.full(n, 0.34, dtype=np.float32)
    pulse_mask = np.zeros(n, dtype=np.float32)
    for sc in scene_audio_specs:
        s_i = max(0, int(round(float(sc.get("start_sec", 0.0)) * sample_rate)))
        e_i = min(n, int(round(float(sc.get("end_sec", 0.0)) * sample_rate)))
        if e_i <= s_i:
            continue
        mood = str(sc.get("bgm_mood") or "normal").lower()
        if mood in ("climax", "wedding", "emotional"):
            raw_mood[s_i:e_i] = 0.54
        elif mood in ("fun", "upbeat", "esports"):
            raw_mood[s_i:e_i] = 0.44
            pulse_mask[s_i:e_i] = 1.0
        elif mood == "silence":
            raw_mood[s_i:e_i] = 0.14
        elif mood == "outro":
            raw_mood[s_i:e_i] = 0.50
        else:
            raw_mood[s_i:e_i] = 0.34

    mood_env = _envelope_smooth(raw_mood, 1.8, sample_rate)
    pulse_env = _envelope_smooth(pulse_mask, 1.2, sample_rate)

    # Warm nostalgic I - V - vi - IV progression in C / G major (Cmaj7 -> Gmaj7 -> Am7 -> Fmaj7)
    chords = [
        (130.81, 196.00, 246.94, 329.63),  # Cmaj7
        (196.00, 246.94, 293.66, 369.99),  # Gmaj7
        (110.00, 164.81, 220.00, 261.63),  # Am7
        (174.61, 220.00, 261.63, 329.63),  # Fmaj7
    ]
    arps = [
        [261.63, 329.63, 392.00, 493.88, 392.00, 329.63],
        [246.94, 293.66, 392.00, 493.88, 392.00, 293.66],
        [220.00, 261.63, 329.63, 392.00, 329.63, 261.63],
        [174.61, 220.00, 261.63, 329.63, 261.63, 220.00],
    ]

    bar_sec = 4.0
    bar_n = int(bar_sec * sample_rate)
    num_bars = int(np.ceil(total_sec / bar_sec)) + 1

    # 1. Soft breathing warm synth pad
    for b_i in range(num_bars):
        pos = b_i * bar_n
        seg_n = min(bar_n + int(0.8 * sample_rate), n - pos)
        if seg_n <= 64:
            continue
        ts = np.arange(seg_n, dtype=np.float32) / float(sample_rate)
        fade_in = np.minimum(1.0, ts / 0.85)
        fade_out = np.minimum(1.0, np.maximum(0.0, (seg_n / float(sample_rate) - ts) / 0.95))
        env = fade_in * fade_out
        ch = chords[b_i % len(chords)]
        pad = np.zeros(seg_n, dtype=np.float32)
        for fi, freq in enumerate(ch):
            pad += np.sin(2.0 * np.pi * freq * ts) * (0.30 if fi == 0 else 0.20)
            pad += np.sin(2.0 * np.pi * (freq * 1.003) * ts) * 0.08
        pad *= env * 0.14
        left[pos : pos + seg_n] += pad * 0.94
        right[pos : pos + seg_n] += pad * 1.04

    # 2. Gentle warm felt-piano arpeggio notes with soft stereo echo
    step_sec = bar_sec / 6.0
    note_n = int(1.65 * sample_rate)
    tn = np.arange(note_n, dtype=np.float32) / float(sample_rate)
    n_att = np.minimum(1.0, tn / 0.028)
    for b_i in range(num_bars):
        arp = arps[b_i % len(arps)]
        for s_i, freq in enumerate(arp):
            pos = int(round((b_i * bar_sec + s_i * step_sec) * sample_rate))
            if pos >= n:
                break
            seg_n = min(note_n, n - pos)
            t_seg = tn[:seg_n]
            env = n_att[:seg_n] * np.exp(-t_seg * 1.95)
            tone = (
                0.76 * np.sin(2.0 * np.pi * freq * t_seg)
                + 0.18 * np.sin(2.0 * np.pi * (freq * 2.0) * t_seg) * np.exp(-t_seg * 3.0)
                + 0.06 * np.sin(2.0 * np.pi * (freq * 3.0) * t_seg) * np.exp(-t_seg * 4.5)
            ) * env * 0.13
            pan_l = 0.85 if (s_i % 2 == 0) else 1.05
            pan_r = 1.05 if (s_i % 2 == 0) else 0.85
            left[pos : pos + seg_n] += tone * pan_l
            right[pos : pos + seg_n] += tone * pan_r

    # 3. Subtle upbeat chill kick/shaker pulse ONLY during fun/esports scenes
    beat_sec = 0.5
    num_beats = int(np.ceil(total_sec / beat_sec))
    kick_n = int(0.08 * sample_rate)
    tk = np.arange(kick_n, dtype=np.float32) / float(sample_rate)
    kick_sig = np.sin(2.0 * np.pi * (105.0 * np.exp(-tk * 30.0) + 46.0) * tk) * np.exp(-tk * 24.0) * 0.12
    rim_sig = np.sin(2.0 * np.pi * 820.0 * tk) * np.exp(-tk * 65.0) * 0.055
    for k_i in range(num_beats):
        pos = int(round(k_i * beat_sec * sample_rate))
        if pos >= n:
            break
        seg_n = min(kick_n, n - pos)
        if pulse_env[pos] < 0.05:
            continue
        hit = (kick_sig[:seg_n] if (k_i % 2 == 0) else rim_sig[:seg_n]) * pulse_env[pos]
        left[pos : pos + seg_n] += hit
        right[pos : pos + seg_n] += hit

    left *= mood_env
    right *= mood_env
    return np.stack([left, right], axis=1).astype(np.float32)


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
    audio_style: str = "horror",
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

        # Place scene-level SFX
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

        # Place line-synced expressive SFX (e.g. dieu_cay_rit right before "Khà...", vine_boom on key reveal!)
        speech_origin = max(0.0, start_sec + lead_pause - j_cut_sec)
        for lt in sc.get("line_timings") or []:
            lsfx = str(lt.get("sfx") or "").strip()
            if not lsfx or lsfx == "none":
                continue
            lclip = generate_sfx(lsfx, sample_rate)
            if lclip is None:
                continue
            rel_s = float(lt.get("rel_start", 0.0))
            dur_s = float(lt.get("dur", 0.5))
            pos_mode = str(lt.get("sfx_at") or "before").lower()
            if pos_mode == "after":
                t_hit = speech_origin + rel_s + max(0.0, dur_s - 0.18)
            elif pos_mode == "mid":
                t_hit = speech_origin + rel_s + dur_s * 0.45
            else:
                # "before": start right ahead of or on the opening syllable
                t_hit = max(start_sec, speech_origin + rel_s - 0.22)
            l_start = max(0, int(round(t_hit * sample_rate)))
            l_end = min(n, l_start + len(lclip))
            if l_end > l_start:
                sfx_bus[l_start:l_end] += lclip[: l_end - l_start]

    if audio_style == "urban_vn":
        bgm_bus = generate_urban_bgm(total_sec, scene_audio_specs, sample_rate)
    elif audio_style == "doc_warm":
        bgm_bus = generate_doc_warm_bgm(total_sec, scene_audio_specs, sample_rate)
    else:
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
