import math
import random
import struct
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "assets" / "audio" / "music" / "preview"
SAMPLE_RATE = 44_100
TAU = math.pi * 2.0
BPM = 72.0
BEAT = 60.0 / BPM
BARS = 8
TRACK_SECONDS = BARS * 4.0 * BEAT
TOTAL_SAMPLES = int(TRACK_SECONDS * SAMPLE_RATE)
CHUNK_SAMPLES = 4096


random.seed(0x0D15EA5E)


def clamp(value: float, low: float = -1.0, high: float = 1.0) -> float:
    return max(low, min(high, value))


def smoothstep(value: float) -> float:
    value = clamp(value, 0.0, 1.0)
    return value * value * (3.0 - 2.0 * value)


def note_freq(note: str) -> float:
    names = {
        "C": 0,
        "C#": 1,
        "D": 2,
        "D#": 3,
        "E": 4,
        "F": 5,
        "F#": 6,
        "G": 7,
        "G#": 8,
        "A": 9,
        "A#": 10,
        "B": 11,
    }
    if note[1] == "#":
        key = note[:2]
        octave = int(note[2:])
    else:
        key = note[:1]
        octave = int(note[1:])
    semitone = names[key] + (octave + 1) * 12
    return 440.0 * (2.0 ** ((semitone - 69) / 12.0))


CHORDS = [
    ["D1", "A1", "D2", "F2", "E3"],
    ["A#0", "F1", "A#1", "D2", "C3"],
    ["C1", "G1", "C2", "D#2", "D3"],
    ["D1", "A1", "C2", "F2", "G2"],
    ["D1", "A1", "D2", "F2", "A2"],
    ["F1", "C2", "F2", "G#2", "E3"],
    ["C1", "G1", "C2", "D#2", "G2"],
    ["D1", "A1", "D2", "F2", "E3"],
]
CHORD_FREQS = [[note_freq(note) for note in chord] for chord in CHORDS]

BELL_EVENTS = [
    (3.0, note_freq("A4"), -0.50),
    (7.5, note_freq("D5"), 0.44),
    (12.0, note_freq("F4"), -0.10),
    (17.8, note_freq("C5"), 0.55),
    (22.7, note_freq("E4"), -0.58),
]


def pan(value: float, pan_value: float) -> tuple[float, float]:
    pan_value = clamp(pan_value, -1.0, 1.0)
    angle = (pan_value + 1.0) * math.pi / 4.0
    return value * math.cos(angle), value * math.sin(angle)


def pack_frame(left: float, right: float) -> bytes:
    return struct.pack("<hh", int(clamp(left) * 32767.0), int(clamp(right) * 32767.0))


def organ_value(t: float, freqs: list[float], bar_env: float) -> tuple[float, float]:
    left = 0.0
    right = 0.0
    slow_gate = 0.82 + 0.18 * math.sin(TAU * 0.18 * t)
    pans = [-0.42, -0.18, 0.06, 0.28, 0.50]
    amps = [0.033, 0.028, 0.024, 0.020, 0.017]
    for idx, freq in enumerate(freqs):
        tone = (
            math.sin(TAU * freq * t)
            + 0.46 * math.sin(TAU * freq * 2.0 * t + idx)
            + 0.21 * math.sin(TAU * freq * 3.01 * t + idx * 0.7)
            + 0.09 * math.sin(TAU * freq * 6.0 * t)
        )
        part_left, part_right = pan(tone * amps[idx] * slow_gate * bar_env, pans[idx])
        left += part_left
        right += part_right
    return left, right


def choir_value(t: float, freqs: list[float], bar_env: float) -> tuple[float, float]:
    left = 0.0
    right = 0.0
    breath = 0.76 + 0.24 * math.sin(TAU * 0.07 * t + 1.3)
    upper = freqs[2:]
    pans = [-0.54, 0.0, 0.54]
    for idx, freq in enumerate(upper):
        drift = 1.0 + 0.003 * math.sin(TAU * (0.09 + idx * 0.013) * t)
        tone = (
            0.60 * math.sin(TAU * freq * drift * t)
            + 0.36 * math.sin(TAU * freq * 2.02 * drift * t + 0.5)
            + 0.28 * math.sin(TAU * freq * 2.98 * drift * t + 1.7)
            + 0.12 * math.sin(TAU * freq * 4.04 * drift * t + 2.4)
        )
        part_left, part_right = pan(tone * 0.028 * breath * bar_env, pans[idx])
        left += part_left
        right += part_right
    return left, right


def drone_value(t: float, low_noise: float) -> tuple[float, float]:
    pulse = 0.72 + 0.28 * math.sin(TAU * 0.045 * t + 0.4) ** 2
    low = (
        0.082 * math.sin(TAU * note_freq("D1") * t)
        + 0.047 * math.sin(TAU * note_freq("A1") * (1.0 + 0.001 * math.sin(TAU * 0.04 * t)) * t)
        + 0.030 * math.sin(TAU * note_freq("D2") * t + 0.9)
        + 0.058 * low_noise
    ) * pulse
    return low * 0.82, low * 0.94


def machine_value(t: float, beat_index: int, beat_phase: float, white: float, high_noise: float) -> tuple[float, float]:
    strong = beat_index % 4 == 0
    medium = beat_index % 2 == 0
    hit_amp = 0.46 if strong else 0.29 if medium else 0.13
    hit_env = math.exp(-beat_phase * 16.0)
    sub = math.sin(TAU * (50.0 + 7.0 * (beat_index % 3)) * beat_phase * BEAT) * hit_amp * 0.27 * hit_env
    metal = high_noise * hit_amp * 0.20 * math.exp(-beat_phase * 28.0)

    tick_phase = (beat_phase - 0.52) % 1.0
    tick = 0.0
    if tick_phase < 0.08 and beat_index % 4 in (1, 3):
        tick = white * 0.085 * math.exp(-tick_phase * 45.0)

    value = sub + metal + tick
    return pan(value, -0.25 if beat_index % 2 == 0 else 0.24)


def bells_value(t: float, high_noise: float) -> tuple[float, float]:
    left = high_noise * 0.008
    right = -high_noise * 0.006
    for start, freq, pan_value in BELL_EVENTS:
        dt = t - start
        if dt < 0.0 or dt > 3.8:
            continue
        env = math.exp(-dt * 0.85)
        tone = (
            math.sin(TAU * freq * dt)
            + 0.42 * math.sin(TAU * freq * 2.71 * dt)
            + 0.23 * math.sin(TAU * freq * 3.96 * dt)
            + 0.12 * math.sin(TAU * freq * 5.38 * dt)
        ) * 0.040 * env
        part_left, part_right = pan(tone, pan_value)
        left += part_left
        right += part_right
    return left, right


def write_outputs() -> list[Path]:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    files = {
        "00_machine_hymn_preview_mix": wave.open(str(OUT_DIR / "00_machine_hymn_preview_mix.wav"), "wb"),
        "01_stem_drone": wave.open(str(OUT_DIR / "01_stem_drone.wav"), "wb"),
        "02_stem_organ": wave.open(str(OUT_DIR / "02_stem_organ.wav"), "wb"),
        "03_stem_choir_pad": wave.open(str(OUT_DIR / "03_stem_choir_pad.wav"), "wb"),
        "04_stem_machine_pulse": wave.open(str(OUT_DIR / "04_stem_machine_pulse.wav"), "wb"),
        "05_stem_bells_noise": wave.open(str(OUT_DIR / "05_stem_bells_noise.wav"), "wb"),
    }
    for wav in files.values():
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)

    chunks = {name: bytearray() for name in files}
    low_noise = 0.0
    high_noise = 0.0
    last_white = 0.0
    bar_seconds = 4.0 * BEAT

    try:
        for sample_index in range(TOTAL_SAMPLES):
            t = sample_index / SAMPLE_RATE
            white = random.random() * 2.0 - 1.0
            low_noise = low_noise * 0.94 + white * 0.06
            raw_high = white - low_noise + (last_white - white) * 0.08
            high_noise = high_noise * 0.45 + raw_high * 0.55
            last_white = white

            bar_float = t / bar_seconds
            bar_index = int(bar_float) % BARS
            bar_pos = t - int(bar_float) * bar_seconds
            bar_env = min(smoothstep(bar_pos / 0.95), smoothstep((bar_seconds - bar_pos) / 1.15))
            freqs = CHORD_FREQS[bar_index]

            beat_float = t / BEAT
            beat_index = int(beat_float)
            beat_phase = beat_float - beat_index

            drone = drone_value(t, low_noise)
            organ = organ_value(t, freqs, bar_env)
            choir = choir_value(t, freqs, min(1.0, bar_env * 1.25))
            machine = machine_value(t, beat_index, beat_phase, white, high_noise)
            bells = bells_value(t, high_noise)

            mix_l = (
                drone[0] * 0.88
                + organ[0] * 0.92
                + choir[0] * 0.80
                + machine[0] * 0.84
                + bells[0] * 0.88
            )
            mix_r = (
                drone[1] * 0.88
                + organ[1] * 0.92
                + choir[1] * 0.80
                + machine[1] * 0.84
                + bells[1] * 0.88
            )
            mix_l = math.tanh(mix_l * 1.28) * 0.86
            mix_r = math.tanh(mix_r * 1.28) * 0.86

            chunks["00_machine_hymn_preview_mix"].extend(pack_frame(mix_l, mix_r))
            chunks["01_stem_drone"].extend(pack_frame(drone[0] * 1.8, drone[1] * 1.8))
            chunks["02_stem_organ"].extend(pack_frame(organ[0] * 2.8, organ[1] * 2.8))
            chunks["03_stem_choir_pad"].extend(pack_frame(choir[0] * 3.0, choir[1] * 3.0))
            chunks["04_stem_machine_pulse"].extend(pack_frame(machine[0] * 3.0, machine[1] * 3.0))
            chunks["05_stem_bells_noise"].extend(pack_frame(bells[0] * 4.5, bells[1] * 4.5))

            if (sample_index + 1) % CHUNK_SAMPLES == 0:
                for name, chunk in chunks.items():
                    files[name].writeframes(chunk)
                    chunk.clear()

        for name, chunk in chunks.items():
            if chunk:
                files[name].writeframes(chunk)
    finally:
        for wav in files.values():
            wav.close()

    return [OUT_DIR / f"{name}.wav" for name in files]


def main() -> None:
    paths = write_outputs()
    for path in paths:
        print(f"{path.stem}: {TRACK_SECONDS:.2f}s -> {path}")


if __name__ == "__main__":
    main()
