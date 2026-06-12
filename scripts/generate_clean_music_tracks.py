import math
import struct
import wave
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "assets" / "audio" / "music" / "clean"
SAMPLE_RATE = 44_100
TABLE_SIZE = 4096
TABLE_MASK = TABLE_SIZE - 1
TAU = math.pi * 2.0
SINE = [math.sin(TAU * i / TABLE_SIZE) for i in range(TABLE_SIZE)]


def clamp(value: float, low: float = -1.0, high: float = 1.0) -> float:
    return max(low, min(high, value))


def note_freq(note: str) -> float:
    offsets = {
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
    midi = offsets[key] + (octave + 1) * 12
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def new_buffer(seconds: float) -> tuple[list[float], list[float]]:
    samples = int(seconds * SAMPLE_RATE)
    return [0.0] * samples, [0.0] * samples


def pan_gains(pan: float) -> tuple[float, float]:
    pan = clamp(pan, -1.0, 1.0)
    angle = (pan + 1.0) * math.pi / 4.0
    return math.cos(angle), math.sin(angle)


def envelope_gain(index: int, samples: int, attack_samples: int, release_samples: int) -> float:
    if attack_samples > 0 and index < attack_samples:
        value = index / attack_samples
        return value * value * (3.0 - 2.0 * value)
    tail = samples - index - 1
    if release_samples > 0 and tail < release_samples:
        value = max(0.0, tail / release_samples)
        return value * value * (3.0 - 2.0 * value)
    return 1.0


def add_note(
    buffer: tuple[list[float], list[float]],
    start: float,
    duration: float,
    freq: float,
    amp: float,
    pan: float,
    harmonics: tuple[tuple[float, float], ...],
    attack: float = 0.02,
    release: float = 0.15,
) -> None:
    left, right = buffer
    start_sample = int(start * SAMPLE_RATE)
    samples = int(duration * SAMPLE_RATE)
    attack_samples = int(attack * SAMPLE_RATE)
    release_samples = int(release * SAMPLE_RATE)
    phase = 0.0
    step = freq * TABLE_SIZE / SAMPLE_RATE
    left_gain, right_gain = pan_gains(pan)
    harmonic_gain = sum(abs(gain) for _ratio, gain in harmonics)
    if harmonic_gain <= 0.0:
        return
    scale = amp / harmonic_gain

    for i in range(samples):
        pos = start_sample + i
        if pos < 0 or pos >= len(left):
            continue
        value = 0.0
        for ratio, gain in harmonics:
            value += SINE[int(phase * ratio) & TABLE_MASK] * gain
        gain = envelope_gain(i, samples, attack_samples, release_samples)
        value *= gain * scale
        left[pos] += value * left_gain
        right[pos] += value * right_gain
        phase += step


def add_chord(
    buffer: tuple[list[float], list[float]],
    start: float,
    duration: float,
    notes: list[str],
    amp: float,
    pan_spread: float,
    harmonics: tuple[tuple[float, float], ...],
    attack: float,
    release: float,
) -> None:
    count = max(1, len(notes) - 1)
    for index, note in enumerate(notes):
        pan = -pan_spread + pan_spread * 2.0 * index / count
        add_note(buffer, start, duration, note_freq(note), amp, pan, harmonics, attack, release)


def add_bell(buffer: tuple[list[float], list[float]], start: float, note: str, amp: float, pan: float) -> None:
    freq = note_freq(note)
    harmonics = ((1.0, 1.0), (2.68, 0.42), (3.92, 0.24), (5.31, 0.12), (7.08, 0.06))
    add_note(buffer, start, 4.2, freq, amp, pan, harmonics, 0.002, 3.3)


def add_machine_hit(buffer: tuple[list[float], list[float]], start: float, amp: float, pan: float) -> None:
    low = ((1.0, 1.0), (2.0, 0.16))
    metal = ((1.0, 0.6), (2.41, 0.5), (3.73, 0.27), (5.60, 0.16))
    add_note(buffer, start, 0.22, 54.0, amp * 0.70, pan, low, 0.001, 0.16)
    add_note(buffer, start + 0.006, 0.18, 180.0, amp * 0.20, -pan * 0.5, metal, 0.001, 0.12)


def add_riser(buffer: tuple[list[float], list[float]], start: float, duration: float, base: str, amp: float) -> None:
    left, right = buffer
    start_sample = int(start * SAMPLE_RATE)
    samples = int(duration * SAMPLE_RATE)
    phase = 0.0
    base_freq = note_freq(base)
    for i in range(samples):
        pos = start_sample + i
        if pos < 0 or pos >= len(left):
            continue
        progress = i / max(1, samples - 1)
        freq = base_freq * (1.0 + progress * 0.85)
        phase += freq * TABLE_SIZE / SAMPLE_RATE
        env = math.sin(math.pi * progress)
        value = SINE[int(phase) & TABLE_MASK] * amp * env
        left[pos] += value * 0.60
        right[pos] += value * 0.60


def apply_echo(buffer: tuple[list[float], list[float]], delay_seconds: float, feedback: float, cross: float) -> None:
    left, right = buffer
    delay = int(delay_seconds * SAMPLE_RATE)
    if delay <= 0 or delay >= len(left):
        return
    for i in range(delay, len(left)):
        left_source = left[i - delay]
        right_source = right[i - delay]
        left[i] += left_source * feedback + right_source * feedback * cross
        right[i] += right_source * feedback + left_source * feedback * cross


def normalize(buffer: tuple[list[float], list[float]], target: float = 0.86) -> None:
    left, right = buffer
    peak = 0.0
    for i in range(len(left)):
        peak = max(peak, abs(left[i]), abs(right[i]))
    if peak < 0.0001:
        return
    gain = target / peak
    for i in range(len(left)):
        left[i] = math.tanh(left[i] * gain * 1.10) / math.tanh(1.10)
        right[i] = math.tanh(right[i] * gain * 1.10) / math.tanh(1.10)


def fade_edges(buffer: tuple[list[float], list[float]], fade_seconds: float = 0.04) -> None:
    left, right = buffer
    fade = int(fade_seconds * SAMPLE_RATE)
    for i in range(min(fade, len(left))):
        in_gain = i / fade
        out_gain = (fade - i) / fade
        left[i] *= in_gain
        right[i] *= in_gain
        left[-1 - i] *= out_gain
        right[-1 - i] *= out_gain


def write_wav(path: Path, buffer: tuple[list[float], list[float]]) -> None:
    left, right = buffer
    frames = bytearray()
    for i in range(len(left)):
        frames.extend(struct.pack("<h", int(clamp(left[i]) * 32767.0)))
        frames.extend(struct.pack("<h", int(clamp(right[i]) * 32767.0)))
    with wave.open(str(path), "wb") as wav:
        wav.setnchannels(2)
        wav.setsampwidth(2)
        wav.setframerate(SAMPLE_RATE)
        wav.writeframes(frames)


ORGAN = ((1.0, 1.0), (2.0, 0.52), (3.0, 0.24), (4.0, 0.13), (6.0, 0.08))
CHOIR = ((1.0, 1.0), (2.01, 0.36), (2.98, 0.28), (4.03, 0.12))
DRONE = ((1.0, 1.0), (2.0, 0.18), (3.0, 0.09))
BRASS = ((1.0, 1.0), (2.0, 0.38), (3.0, 0.30), (5.0, 0.12))


def compose_peace() -> tuple[str, tuple[list[float], list[float]]]:
    bpm = 62.0
    beat = 60.0 / bpm
    bar = beat * 4.0
    seconds = bar * 8.0
    buffer = new_buffer(seconds)
    progression = [
        ["D2", "A2", "D3", "F3", "E4"],
        ["A#1", "F2", "A#2", "D3", "C4"],
        ["C2", "G2", "C3", "D#3", "D4"],
        ["D2", "A2", "D3", "F3", "A3"],
        ["D2", "A2", "D3", "F3", "E4"],
        ["F2", "C3", "F3", "G#3", "E4"],
        ["C2", "G2", "C3", "D#3", "G3"],
        ["D2", "A2", "D3", "F3", "E4"],
    ]
    add_note(buffer, 0.0, seconds, note_freq("D1"), 0.11, -0.18, DRONE, 2.2, 2.6)
    add_note(buffer, 0.0, seconds, note_freq("A1"), 0.055, 0.22, DRONE, 2.4, 2.8)
    for index, chord in enumerate(progression):
        start = index * bar
        add_chord(buffer, start, bar + 0.45, chord, 0.072, 0.45, ORGAN, 0.55, 1.1)
        if index % 2 == 0:
            add_chord(buffer, start + beat * 0.45, bar * 2.0, chord[2:], 0.045, 0.58, CHOIR, 1.4, 1.6)
    for start, note, pan in [(bar * 1.0, "A4", -0.5), (bar * 2.7, "D5", 0.42), (bar * 4.5, "F4", -0.18), (bar * 6.2, "E5", 0.48)]:
        add_bell(buffer, start, note, 0.030, pan)
    apply_echo(buffer, 0.29, 0.07, 0.35)
    apply_echo(buffer, 0.53, 0.045, -0.20)
    normalize(buffer, 0.82)
    fade_edges(buffer)
    return "01_peace_machine_chapel.wav", buffer


def compose_battle() -> tuple[str, tuple[list[float], list[float]]]:
    bpm = 108.0
    beat = 60.0 / bpm
    bar = beat * 4.0
    seconds = bar * 12.0
    buffer = new_buffer(seconds)
    progression = [
        ["D1", "A1", "D2", "F2", "E3"],
        ["D1", "A1", "C2", "F2", "G2"],
        ["A#0", "F1", "A#1", "D2", "C3"],
        ["C1", "G1", "C2", "D#2", "D3"],
        ["D1", "A1", "D2", "F2", "E3"],
        ["F1", "C2", "F2", "G#2", "E3"],
    ]
    add_note(buffer, 0.0, seconds, note_freq("D1"), 0.12, 0.0, DRONE, 0.8, 1.2)
    for index in range(12):
        chord = progression[index % len(progression)]
        start = index * bar
        add_chord(buffer, start, bar + 0.18, chord, 0.060, 0.38, ORGAN, 0.12, 0.55)
        if index % 3 == 0:
            add_chord(buffer, start + beat, bar * 1.7, chord[2:], 0.034, 0.55, CHOIR, 0.7, 1.0)
    for beat_index in range(int(seconds / beat)):
        start = beat_index * beat
        amp = 0.22 if beat_index % 4 == 0 else 0.13 if beat_index % 2 == 0 else 0.075
        add_machine_hit(buffer, start, amp, -0.20 if beat_index % 2 == 0 else 0.24)
        if beat_index % 4 in (1, 3):
            add_note(buffer, start + beat * 0.54, 0.10, 320.0, 0.030, 0.36, ((1.0, 1.0), (2.35, 0.42)), 0.001, 0.07)
    for start, note, pan in [(bar * 2.0, "D4", -0.55), (bar * 5.5, "F4", 0.50), (bar * 8.0, "A4", -0.35), (bar * 10.0, "C5", 0.42)]:
        add_bell(buffer, start, note, 0.032, pan)
    add_riser(buffer, bar * 9.6, bar * 1.5, "D2", 0.030)
    apply_echo(buffer, 0.18, 0.045, 0.15)
    apply_echo(buffer, 0.41, 0.055, -0.22)
    normalize(buffer, 0.86)
    fade_edges(buffer)
    return "02_battle_iron_liturgy.wav", buffer


def compose_win() -> tuple[str, tuple[list[float], list[float]]]:
    bpm = 78.0
    beat = 60.0 / bpm
    bar = beat * 4.0
    seconds = bar * 7.0
    buffer = new_buffer(seconds)
    progression = [
        ["D2", "A2", "D3", "F3", "A3"],
        ["F2", "C3", "F3", "A3", "C4"],
        ["G2", "D3", "G3", "A#3", "D4"],
        ["A2", "E3", "A3", "C4", "E4"],
        ["D2", "A2", "D3", "F3", "A3"],
        ["A#1", "F2", "A#2", "D3", "F3"],
        ["D2", "A2", "D3", "F3", "D4"],
    ]
    add_note(buffer, 0.0, seconds, note_freq("D1"), 0.075, -0.1, DRONE, 1.0, 2.0)
    for index, chord in enumerate(progression):
        start = index * bar
        add_chord(buffer, start, bar + 0.4, chord, 0.073, 0.48, ORGAN, 0.28, 1.0)
        add_chord(buffer, start + beat * 0.35, bar + 0.55, chord[2:], 0.045, 0.62, CHOIR, 0.8, 1.3)
    for start, note, pan, amp in [
        (beat * 2.0, "D5", -0.52, 0.035),
        (beat * 4.0, "F5", 0.48, 0.033),
        (beat * 6.0, "A5", -0.28, 0.030),
        (beat * 10.0, "D6", 0.38, 0.026),
        (beat * 18.0, "A5", -0.44, 0.032),
    ]:
        add_bell(buffer, start, note, amp, pan)
    for start in [bar * 2.0, bar * 4.0, bar * 6.0]:
        add_machine_hit(buffer, start, 0.11, 0.0)
    add_riser(buffer, bar * 4.7, bar * 1.2, "D3", 0.026)
    apply_echo(buffer, 0.31, 0.07, 0.24)
    apply_echo(buffer, 0.62, 0.045, -0.12)
    normalize(buffer, 0.84)
    fade_edges(buffer)
    return "03_win_ritual_ascent.wav", buffer


def main() -> None:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for filename, buffer in [compose_peace(), compose_battle(), compose_win()]:
        path = OUT_DIR / filename
        write_wav(path, buffer)
        seconds = len(buffer[0]) / SAMPLE_RATE
        print(f"{filename}: {seconds:.2f}s -> {path}")


if __name__ == "__main__":
    main()
