import math
import random
import struct
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "assets" / "audio" / "sfx"
NEXT_PACK_DIR = OUT_DIR / "next_pack"
SAMPLE_RATE = 44_100
TAU = math.pi * 2.0


random.seed(0x5F3759DF)


def clamp(value: float, low: float = -1.0, high: float = 1.0) -> float:
    return max(low, min(high, value))


def smoothstep(value: float) -> float:
    value = clamp(value, 0.0, 1.0)
    return value * value * (3.0 - 2.0 * value)


def envelope(t: float, duration: float, attack: float = 0.006, release: float = 0.04) -> float:
    attack_gain = 1.0 if attack <= 0.0 else smoothstep(t / attack)
    release_gain = 1.0 if release <= 0.0 else smoothstep((duration - t) / release)
    return min(attack_gain, release_gain)


def waveform(kind: str, phase: float) -> float:
    if kind == "square":
        return 1.0 if math.sin(phase) >= 0.0 else -1.0
    if kind == "triangle":
        return (2.0 / math.pi) * math.asin(math.sin(phase))
    if kind == "saw":
        return 2.0 * (phase / TAU - math.floor(phase / TAU + 0.5))
    return math.sin(phase)


def add_osc(buffer: list[float], start: float, duration: float, freq, amp, kind: str = "sine") -> None:
    start_sample = int(start * SAMPLE_RATE)
    sample_count = int(duration * SAMPLE_RATE)
    phase = 0.0
    for j in range(sample_count):
        index = start_sample + j
        if index < 0 or index >= len(buffer):
            continue
        t = j / SAMPLE_RATE
        progress = 0.0 if sample_count <= 1 else j / (sample_count - 1)
        frequency = freq(t, progress) if callable(freq) else freq
        gain = amp(t, progress) if callable(amp) else amp
        phase += TAU * frequency / SAMPLE_RATE
        buffer[index] += waveform(kind, phase) * gain


def add_noise(buffer: list[float], start: float, duration: float, amp, color: str = "white") -> None:
    start_sample = int(start * SAMPLE_RATE)
    sample_count = int(duration * SAMPLE_RATE)
    low_pass = 0.0
    high_pass = 0.0
    last_white = 0.0
    for j in range(sample_count):
        index = start_sample + j
        if index < 0 or index >= len(buffer):
            continue
        t = j / SAMPLE_RATE
        progress = 0.0 if sample_count <= 1 else j / (sample_count - 1)
        white = random.random() * 2.0 - 1.0
        low_pass = low_pass * 0.88 + white * 0.12
        raw_high = white - low_pass * 0.75 + (last_white - white) * 0.18
        high_pass = high_pass * 0.35 + raw_high * 0.65
        last_white = white

        if color == "low":
            value = low_pass
        elif color == "high":
            value = high_pass
        elif color == "crackle":
            value = white if abs(white) > 0.78 else white * 0.18
        else:
            value = white

        gain = amp(t, progress) if callable(amp) else amp
        buffer[index] += value * gain


def add_click(buffer: list[float], start: float, amp: float = 0.65, duration: float = 0.018) -> None:
    add_noise(buffer, start, duration, lambda _t, p: amp * math.exp(-p * 14.0), "high")
    add_osc(buffer, start, duration * 1.4, 1400.0, lambda _t, p: amp * 0.16 * math.exp(-p * 9.0), "triangle")


def add_thunk(buffer: list[float], start: float, amp: float = 0.8, base: float = 90.0, duration: float = 0.11) -> None:
    add_osc(
        buffer,
        start,
        duration,
        lambda _t, p: base * (1.8 - p * 0.8),
        lambda t, p: amp * math.exp(-p * 9.0) * envelope(t, duration, 0.001, 0.03),
        "sine",
    )
    add_noise(buffer, start, min(0.035, duration), lambda _t, p: amp * 0.45 * math.exp(-p * 7.0), "low")


def normalize(buffer: list[float], target: float) -> None:
    peak = max((abs(sample) for sample in buffer), default=0.0)
    if peak < 0.0001:
        return
    gain = target / peak
    for i, sample in enumerate(buffer):
        buffer[i] = clamp(sample * gain)


def write_wav(path: Path, buffer: list[float]) -> None:
    frames = bytearray()
    for sample in buffer:
        frames.extend(struct.pack("<h", int(clamp(sample) * 32767.0)))
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(frames)


def read_wav_frames(path: Path) -> bytes:
    with wave.open(str(path), "rb") as wav:
        if wav.getnchannels() != 1 or wav.getsampwidth() != 2 or wav.getframerate() != SAMPLE_RATE:
            raise ValueError(f"Unexpected WAV format: {path}")
        return wav.readframes(wav.getnframes())


def write_preview(rendered: list[dict], out_dir: Path = OUT_DIR, base_name: str = "sfx_preview_all") -> tuple[Path, Path]:
    preview_path = out_dir / f"{base_name}.wav"
    labels_path = out_dir / f"{base_name}_labels.txt"
    gap_seconds = 0.45
    gap = b"\x00\x00" * int(gap_seconds * SAMPLE_RATE)
    frames = bytearray()
    labels = []
    cursor = 0.0

    for item in rendered:
        if frames:
            frames.extend(gap)
            cursor += gap_seconds

        sound_frames = read_wav_frames(item["path"])
        start = cursor
        duration = len(sound_frames) / 2 / SAMPLE_RATE
        end = start + duration
        labels.append(f"{start:.3f}\t{end:.3f}\t{item['name']}")
        frames.extend(sound_frames)
        cursor = end

    with wave.open(str(preview_path), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(frames)

    labels_path.write_text("\n".join(labels) + "\n", encoding="utf-8")
    return preview_path, labels_path


def render(name: str, duration: float, composer, target: float = 0.9, out_dir: Path = OUT_DIR) -> dict:
    buffer = [0.0] * int(math.ceil(duration * SAMPLE_RATE))
    composer(buffer)

    fade_samples = int(0.008 * SAMPLE_RATE)
    for i in range(min(fade_samples, len(buffer))):
        fade_in = max(i / fade_samples, 0.35)
        fade_out = (fade_samples - i) / fade_samples
        buffer[i] *= fade_in
        buffer[-1 - i] *= fade_out

    normalize(buffer, target)
    out_dir.mkdir(parents=True, exist_ok=True)
    path = out_dir / f"{name}.wav"
    write_wav(path, buffer)
    return {"name": name, "seconds": duration, "path": path}


def compose_weapon_ready(buffer: list[float]) -> None:
    add_osc(buffer, 0.00, 0.18, lambda _t, p: 620.0 + 260.0 * p, lambda t, p: 0.32 * envelope(t, 0.18, 0.004, 0.045) * (1.0 - p * 0.12), "triangle")
    add_osc(buffer, 0.12, 0.22, lambda _t, p: 880.0 + 340.0 * p, lambda t, _p: 0.30 * envelope(t, 0.22, 0.004, 0.08))
    add_osc(buffer, 0.25, 0.26, 1478.0, lambda t, p: 0.22 * math.exp(-p * 3.5) * envelope(t, 0.26, 0.002, 0.12))
    add_osc(buffer, 0.25, 0.24, 2217.0, lambda t, p: 0.12 * math.exp(-p * 4.0) * envelope(t, 0.24, 0.002, 0.10))
    add_noise(buffer, 0.00, 0.08, lambda _t, p: 0.045 * math.exp(-p * 5.0), "high")


def compose_error_buzz(buffer: list[float]) -> None:
    add_osc(buffer, 0.00, 0.44, lambda t, p: 155.0 - 35.0 * p + math.sin(TAU * 15.0 * t) * 12.0, lambda t, _p: 0.38 * envelope(t, 0.44, 0.006, 0.035), "square")
    add_osc(buffer, 0.02, 0.40, 77.0, lambda t, _p: 0.20 * envelope(t, 0.40, 0.004, 0.04), "saw")
    add_noise(buffer, 0.00, 0.42, lambda t, _p: 0.12 * (0.55 + 0.45 * math.sin(TAU * 28.0 * t)) * envelope(t, 0.42, 0.004, 0.04), "high")


def compose_repair_done(buffer: list[float]) -> None:
    add_click(buffer, 0.000, 0.50, 0.018)
    add_click(buffer, 0.075, 0.43, 0.018)
    add_click(buffer, 0.155, 0.38, 0.016)
    add_thunk(buffer, 0.22, 0.34, 170.0, 0.07)
    add_osc(buffer, 0.30, 0.18, 740.0, lambda t, _p: 0.28 * envelope(t, 0.18, 0.004, 0.07), "triangle")
    add_osc(buffer, 0.38, 0.20, 1110.0, lambda t, _p: 0.20 * envelope(t, 0.20, 0.004, 0.09))


def compose_fire_start(buffer: list[float]) -> None:
    add_noise(buffer, 0.00, 0.09, lambda _t, p: 0.80 * math.exp(-p * 4.0), "crackle")
    add_noise(buffer, 0.04, 0.62, lambda t, p: 0.42 * envelope(t, 0.62, 0.02, 0.16) * (1.0 - p * 0.25), "high")
    add_noise(buffer, 0.08, 0.52, lambda t, _p: 0.30 * envelope(t, 0.52, 0.015, 0.13), "crackle")
    add_osc(buffer, 0.00, 0.18, lambda _t, p: 120.0 - 35.0 * p, lambda _t, p: 0.20 * math.exp(-p * 5.0), "saw")


def compose_fire_out(buffer: list[float]) -> None:
    add_noise(buffer, 0.00, 0.68, lambda t, p: 0.50 * envelope(t, 0.68, 0.012, 0.20) * (1.0 - p * 0.35), "high")
    add_noise(buffer, 0.12, 0.38, lambda t, _p: 0.20 * envelope(t, 0.38, 0.02, 0.16))
    add_osc(buffer, 0.02, 0.45, lambda _t, p: 360.0 - 230.0 * p, lambda t, _p: 0.10 * envelope(t, 0.45, 0.008, 0.18), "triangle")
    add_thunk(buffer, 0.59, 0.26, 78.0, 0.10)


def compose_breach_start(buffer: list[float]) -> None:
    add_thunk(buffer, 0.00, 0.74, 62.0, 0.16)
    add_noise(buffer, 0.00, 0.08, lambda _t, p: 0.70 * math.exp(-p * 5.0), "low")
    add_noise(buffer, 0.05, 0.82, lambda t, p: 0.52 * envelope(t, 0.82, 0.03, 0.18) * (1.0 - p * 0.2), "high")
    add_osc(buffer, 0.05, 0.55, lambda t, _p: 920.0 + math.sin(TAU * 9.0 * t) * 70.0, lambda t, _p: 0.065 * envelope(t, 0.55, 0.02, 0.16))
    add_noise(buffer, 0.35, 0.34, lambda t, _p: 0.18 * envelope(t, 0.34, 0.02, 0.12), "crackle")


def compose_breach_sealed(buffer: list[float]) -> None:
    add_noise(buffer, 0.00, 0.42, lambda t, p: 0.40 * envelope(t, 0.42, 0.01, 0.11) * (1.0 - p), "high")
    add_osc(buffer, 0.02, 0.36, lambda _t, p: 780.0 - 260.0 * p, lambda t, _p: 0.08 * envelope(t, 0.36, 0.01, 0.09))
    add_click(buffer, 0.39, 0.55, 0.016)
    add_thunk(buffer, 0.43, 0.62, 118.0, 0.12)
    add_click(buffer, 0.53, 0.34, 0.012)


def compose_power_click(buffer: list[float]) -> None:
    add_click(buffer, 0.000, 0.60, 0.012)
    add_thunk(buffer, 0.018, 0.23, 150.0, 0.055)
    add_osc(buffer, 0.045, 0.12, lambda _t, p: 520.0 + 120.0 * p, lambda t, _p: 0.11 * envelope(t, 0.12, 0.002, 0.055), "triangle")
    add_click(buffer, 0.13, 0.30, 0.010)


def compose_crew_injured(buffer: list[float]) -> None:
    add_thunk(buffer, 0.00, 0.56, 72.0, 0.14)
    add_noise(buffer, 0.00, 0.10, lambda _t, p: 0.42 * math.exp(-p * 4.5), "low")
    add_osc(buffer, 0.10, 0.18, lambda t, _p: 520.0 + math.sin(TAU * 18.0 * t) * 42.0, lambda t, _p: 0.21 * envelope(t, 0.18, 0.004, 0.05), "triangle")
    add_osc(buffer, 0.24, 0.20, lambda t, _p: 430.0 + math.sin(TAU * 15.0 * t) * 34.0, lambda t, _p: 0.16 * envelope(t, 0.20, 0.004, 0.06), "triangle")
    add_noise(buffer, 0.10, 0.25, lambda t, p: 0.055 * envelope(t, 0.25, 0.006, 0.07) * (1.0 - p * 0.3), "high")


def compose_crew_healed(buffer: list[float]) -> None:
    add_osc(buffer, 0.00, 0.22, lambda _t, p: 520.0 + 220.0 * p, lambda t, _p: 0.20 * envelope(t, 0.22, 0.006, 0.08), "sine")
    add_osc(buffer, 0.14, 0.24, lambda _t, p: 760.0 + 260.0 * p, lambda t, _p: 0.18 * envelope(t, 0.24, 0.006, 0.10), "triangle")
    add_osc(buffer, 0.32, 0.30, 1320.0, lambda t, p: 0.12 * math.exp(-p * 3.6) * envelope(t, 0.30, 0.003, 0.15))
    add_noise(buffer, 0.06, 0.48, lambda t, p: 0.035 * envelope(t, 0.48, 0.02, 0.18) * (1.0 - p * 0.3), "high")


def compose_jump_select(buffer: list[float]) -> None:
    add_click(buffer, 0.00, 0.40, 0.010)
    add_osc(buffer, 0.025, 0.15, lambda _t, p: 480.0 + 420.0 * p, lambda t, _p: 0.18 * envelope(t, 0.15, 0.003, 0.055), "triangle")
    add_osc(buffer, 0.12, 0.18, 960.0, lambda t, p: 0.12 * math.exp(-p * 4.0) * envelope(t, 0.18, 0.002, 0.08))
    add_noise(buffer, 0.00, 0.10, lambda _t, p: 0.035 * math.exp(-p * 7.0), "high")


def compose_jump_execute(buffer: list[float]) -> None:
    add_noise(buffer, 0.00, 1.02, lambda t, p: 0.22 * envelope(t, 1.02, 0.18, 0.24) * (0.35 + p), "high")
    add_osc(buffer, 0.00, 0.82, lambda _t, p: 90.0 + 170.0 * p * p, lambda t, p: 0.26 * envelope(t, 0.82, 0.08, 0.18) * (0.45 + p * 0.55), "saw")
    add_osc(buffer, 0.18, 0.64, lambda _t, p: 240.0 + 720.0 * p, lambda t, _p: 0.14 * envelope(t, 0.64, 0.08, 0.13), "triangle")
    add_noise(buffer, 0.78, 0.15, lambda _t, p: 0.75 * math.exp(-p * 4.0), "white")
    add_thunk(buffer, 0.86, 0.42, 58.0, 0.16)
    add_osc(buffer, 0.88, 0.24, lambda _t, p: 1320.0 - 620.0 * p, lambda t, p: 0.10 * math.exp(-p * 3.8) * envelope(t, 0.24, 0.002, 0.11))


def compose_ui_click(buffer: list[float]) -> None:
    add_click(buffer, 0.000, 0.46, 0.010)
    add_osc(buffer, 0.010, 0.065, 1860.0, lambda t, p: 0.18 * math.exp(-p * 7.0) * envelope(t, 0.065, 0.001, 0.025), "triangle")
    add_osc(buffer, 0.030, 0.050, 930.0, lambda t, p: 0.08 * math.exp(-p * 6.0) * envelope(t, 0.050, 0.001, 0.020), "sine")


def compose_map_open(buffer: list[float]) -> None:
    add_click(buffer, 0.000, 0.34, 0.012)
    add_osc(buffer, 0.020, 0.30, lambda _t, p: 230.0 + 720.0 * smoothstep(p), lambda t, p: 0.18 * envelope(t, 0.30, 0.012, 0.070) * (1.0 - p * 0.15), "triangle")
    add_osc(buffer, 0.060, 0.22, lambda _t, p: 460.0 + 880.0 * p, lambda t, p: 0.10 * envelope(t, 0.22, 0.012, 0.060), "sine")
    add_osc(buffer, 0.220, 0.17, 1160.0, lambda t, p: 0.08 * math.exp(-p * 4.2) * envelope(t, 0.17, 0.002, 0.075), "sine")


def compose_map_close(buffer: list[float]) -> None:
    add_click(buffer, 0.000, 0.30, 0.012)
    add_osc(buffer, 0.010, 0.28, lambda _t, p: 960.0 - 610.0 * smoothstep(p), lambda t, _p: 0.17 * envelope(t, 0.28, 0.008, 0.070), "triangle")
    add_osc(buffer, 0.050, 0.24, lambda _t, p: 520.0 - 190.0 * p, lambda t, p: 0.11 * envelope(t, 0.24, 0.008, 0.080), "sine")
    add_thunk(buffer, 0.250, 0.18, 118.0, 0.055)


def compose_crew_selected(buffer: list[float]) -> None:
    add_osc(buffer, 0.000, 0.13, 620.0, lambda t, _p: 0.20 * envelope(t, 0.13, 0.004, 0.035), "triangle")
    add_osc(buffer, 0.095, 0.17, 930.0, lambda t, p: 0.18 * math.exp(-p * 2.2) * envelope(t, 0.17, 0.004, 0.070), "triangle")
    add_osc(buffer, 0.120, 0.13, 1240.0, lambda t, p: 0.08 * math.exp(-p * 3.0) * envelope(t, 0.13, 0.002, 0.050), "sine")


def compose_task_started(buffer: list[float]) -> None:
    add_click(buffer, 0.000, 0.42, 0.012)
    add_click(buffer, 0.085, 0.30, 0.010)
    add_osc(buffer, 0.020, 0.21, lambda _t, p: 340.0 + 230.0 * p, lambda t, _p: 0.15 * envelope(t, 0.21, 0.006, 0.070), "triangle")
    add_osc(buffer, 0.170, 0.18, 780.0, lambda t, p: 0.12 * math.exp(-p * 3.8) * envelope(t, 0.18, 0.002, 0.080), "sine")


def compose_task_cancelled(buffer: list[float]) -> None:
    add_osc(buffer, 0.000, 0.32, lambda _t, p: 430.0 - 170.0 * p, lambda t, _p: 0.19 * envelope(t, 0.32, 0.006, 0.060), "triangle")
    add_osc(buffer, 0.030, 0.28, lambda t, p: 215.0 - 55.0 * p + math.sin(TAU * 18.0 * t) * 8.0, lambda t, _p: 0.10 * envelope(t, 0.28, 0.004, 0.050), "square")
    add_click(buffer, 0.260, 0.18, 0.010)


def compose_weapon_charged(buffer: list[float]) -> None:
    add_osc(buffer, 0.000, 0.17, lambda _t, p: 420.0 + 260.0 * p, lambda t, _p: 0.20 * envelope(t, 0.17, 0.006, 0.045), "triangle")
    add_osc(buffer, 0.105, 0.18, lambda _t, p: 680.0 + 360.0 * p, lambda t, _p: 0.20 * envelope(t, 0.18, 0.006, 0.055), "triangle")
    add_osc(buffer, 0.225, 0.28, 1320.0, lambda t, p: 0.19 * math.exp(-p * 3.2) * envelope(t, 0.28, 0.002, 0.120), "sine")
    add_osc(buffer, 0.225, 0.24, 1980.0, lambda t, p: 0.08 * math.exp(-p * 4.0) * envelope(t, 0.24, 0.002, 0.100), "sine")


def compose_shield_recharge_complete(buffer: list[float]) -> None:
    add_osc(buffer, 0.000, 0.18, 520.0, lambda t, _p: 0.14 * envelope(t, 0.18, 0.008, 0.060), "sine")
    add_osc(buffer, 0.085, 0.25, 780.0, lambda t, p: 0.17 * math.exp(-p * 2.5) * envelope(t, 0.25, 0.006, 0.110), "sine")
    add_osc(buffer, 0.140, 0.28, 1040.0, lambda t, p: 0.09 * math.exp(-p * 2.8) * envelope(t, 0.28, 0.006, 0.120), "sine")
    add_osc(buffer, 0.220, 0.20, 1560.0, lambda t, p: 0.06 * math.exp(-p * 4.2) * envelope(t, 0.20, 0.002, 0.080), "sine")


def compose_oxygen_low_alarm(buffer: list[float]) -> None:
    for start in [0.000, 0.360]:
        add_osc(buffer, start, 0.18, lambda t, _p: 740.0 + math.sin(TAU * 7.0 * t) * 18.0, lambda t, _p: 0.22 * envelope(t, 0.18, 0.006, 0.030), "triangle")
        add_osc(buffer, start, 0.18, 370.0, lambda t, _p: 0.08 * envelope(t, 0.18, 0.006, 0.030), "sine")
    add_osc(buffer, 0.710, 0.22, 560.0, lambda t, p: 0.16 * math.exp(-p * 2.5) * envelope(t, 0.22, 0.006, 0.075), "triangle")


def compose_hull_critical_alarm(buffer: list[float]) -> None:
    for start in [0.000, 0.300, 0.600]:
        add_osc(buffer, start, 0.20, lambda t, p: 260.0 - 35.0 * p + math.sin(TAU * 10.0 * t) * 9.0, lambda t, _p: 0.25 * envelope(t, 0.20, 0.004, 0.050), "square")
        add_osc(buffer, start, 0.22, 130.0, lambda t, _p: 0.12 * envelope(t, 0.22, 0.004, 0.060), "sine")
    add_thunk(buffer, 0.870, 0.26, 72.0, 0.12)


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    rendered = [
        render("weapon_ready", 0.54, compose_weapon_ready, 0.84),
        render("error_buzz", 0.46, compose_error_buzz, 0.86),
        render("repair_done", 0.62, compose_repair_done, 0.82),
        render("fire_start", 0.72, compose_fire_start, 0.90),
        render("fire_out", 0.82, compose_fire_out, 0.86),
        render("breach_start", 0.94, compose_breach_start, 0.92),
        render("breach_sealed", 0.74, compose_breach_sealed, 0.86),
        render("power_click", 0.28, compose_power_click, 0.78),
        render("crew_injured", 0.56, compose_crew_injured, 0.84),
        render("crew_healed", 0.66, compose_crew_healed, 0.80),
        render("jump_select", 0.34, compose_jump_select, 0.76),
        render("jump_execute", 1.18, compose_jump_execute, 0.90),
    ]
    for item in rendered:
        print(f"{item['name']}: {item['seconds']:.2f}s -> {item['path']}")
    preview_path, labels_path = write_preview(rendered)
    print(f"preview: {preview_path}")
    print(f"labels: {labels_path}")

    next_pack = [
        render("01_ui_click", 0.16, compose_ui_click, 0.72, NEXT_PACK_DIR),
        render("02_map_open", 0.46, compose_map_open, 0.78, NEXT_PACK_DIR),
        render("03_map_close", 0.42, compose_map_close, 0.78, NEXT_PACK_DIR),
        render("04_crew_selected", 0.35, compose_crew_selected, 0.76, NEXT_PACK_DIR),
        render("05_task_started", 0.42, compose_task_started, 0.78, NEXT_PACK_DIR),
        render("06_task_cancelled", 0.42, compose_task_cancelled, 0.80, NEXT_PACK_DIR),
        render("07_weapon_charged", 0.60, compose_weapon_charged, 0.84, NEXT_PACK_DIR),
        render("08_shield_recharge_complete", 0.52, compose_shield_recharge_complete, 0.80, NEXT_PACK_DIR),
        render("09_oxygen_low_alarm", 1.02, compose_oxygen_low_alarm, 0.84, NEXT_PACK_DIR),
        render("10_hull_critical_alarm", 1.10, compose_hull_critical_alarm, 0.86, NEXT_PACK_DIR),
    ]
    for item in next_pack:
        print(f"{item['name']}: {item['seconds']:.2f}s -> {item['path']}")
    next_preview_path, next_labels_path = write_preview(next_pack, NEXT_PACK_DIR, "next_pack_preview_all")
    print(f"next preview: {next_preview_path}")
    print(f"next labels: {next_labels_path}")


if __name__ == "__main__":
    main()
