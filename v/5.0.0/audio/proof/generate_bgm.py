"""
LUMENFALL — Procedural Stereo BGM Stem Generator (made for this game).
Faithfully renders music.js SCORE (D Dorian, 76 BPM, 8 bars = 25.26316s)
into 5 sample-accurate seamless-looping stereo stems.
"""
import os
import re
import wave
import numpy as np

SR = 44100
BPM = 76.0
BARS = 8
SPB = 60.0 / BPM
BAR_SEC = 4.0 * SPB
LOOP_SEC = BARS * BAR_SEC  # 25.263157894736842 s
N_SAMPLES = int(round(LOOP_SEC * SR))  # 1,114,105 samples
RNG = np.random.default_rng(7608)

NOTE_MAP = {"C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "Gb": 6,
            "G": 7, "G#": 8, "Ab": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def note_freq(name):
    m = re.match(r"^([A-G][#b]?)(-?\d+)$", name)
    pc, octv = m.group(1), int(m.group(2))
    midi = (octv + 1) * 12 + NOTE_MAP[pc]
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def up_oct(name, oct_delta=1):
    return re.sub(r"-?\d+$", lambda m: str(int(m.group(0)) + oct_delta), name)


def coin(bar, k):
    val = ((bar * 2 + k + 7) * 2654435761) & 0xFFFFFFFF
    return (val % 2) == 0


CHORDS = [
    {"pad": ["D3", "F3", "A3", "E4"], "open": ["D3", "A3"], "bass": "D2", "fifth": "A2"},
    {"pad": ["D3", "G3", "B3", "D4"], "open": ["D3", "G3"], "bass": "D2", "fifth": "A2"},
    {"pad": ["F3", "A3", "C4", "E4"], "open": ["F3", "C4"], "bass": "F2", "fifth": "C3"},
    {"pad": ["C3", "G3", "D4", "E4"], "open": ["C3", "G3"], "bass": "C2", "fifth": "G2"},
    {"pad": ["E3", "G3", "B3", "D4"], "open": ["E3", "B3"], "bass": "E2", "fifth": "B2"},
    {"pad": ["A2", "E3", "G3", "C4"], "open": ["A2", "E3"], "bass": "A2", "fifth": "E3"},
    {"pad": ["G2", "D3", "A3", "B3"], "open": ["G2", "D3"], "bass": "G2", "fifth": "D3"},
    {"pad": ["A2", "E3", "A3", "D4"], "open": ["A2", "E3"], "bass": "A2", "fifth": "E3"},
]

DAWN_CHORDS = {
    0: {"pad": ["D3", "F#3", "A3", "E4"], "bass": "D2", "fifth": "A2"},
    2: {"pad": ["B2", "F#3", "A3", "D4"], "bass": "B2", "fifth": "F#3"},
    3: {"pad": ["G2", "D3", "F#3", "B3"], "bass": "G2", "fifth": "D3"},
    5: {"pad": ["A2", "E3", "B3", "C#4"], "bass": "A2", "fifth": "E3"},
    7: {"pad": ["A2", "D3", "F#3", "A3"], "bass": "A2", "fifth": "E3"},
}

LEAD = [
    (0, 0.0, "A4", 1.5), (0, 1.5, "G4", 0.5), (0, 2.0, "F4", 1.0),
    (1, 0.0, "G4", 2.0), (1, 2.5, "B4", 0.5),
    (2, 0.0, "C5", 1.5), (2, 1.5, "A4", 1.0), (2, 2.5, "G4", 0.5),
    (3, 0.0, "E4", 2.0),
    (4, 0.5, "G4", 1.0), (4, 1.5, "B4", 1.0), (4, 2.5, "D5", 0.5),
    (5, 0.0, "C5", 1.5), (5, 1.5, "A4", 1.0), (5, 2.5, "G4", 0.5),
    (6, 0.0, "B4", 1.5), (6, 1.5, "A4", 1.0), (6, 2.5, "G4", 0.5),
    (7, 0.0, "E4", 1.0), (7, 1.0, "D4", 1.5),
]

DAWN_LEAD = {
    (0, 2.0): ("F#4", 1.0),
    (2, 0.0): ("D5", 1.5),
    (5, 0.0): ("C#5", 1.5),
    (7, 1.0): ("F#4", 2.5),
}

ARP_PATTERN = [0, 1, 2, 3, 2, 1, 2, -1]
HARMONIC = ["D5", "A5", "F#5", "A5"]


def add_stereo_wrap(buf, start_s, sig_l, sig_r):
    """Add stereo note into circular N_SAMPLES buffer for seamless looping."""
    idx0 = int(round(start_s * SR)) % N_SAMPLES
    n = len(sig_l)
    end = idx0 + n
    if end <= N_SAMPLES:
        buf[0, idx0:end] += sig_l
        buf[1, idx0:end] += sig_r
    else:
        first = N_SAMPLES - idx0
        buf[0, idx0:] += sig_l[:first]
        buf[1, idx0:] += sig_r[:first]
        rem = n - first
        buf[0, :rem] += sig_l[first:]
        buf[1, :rem] += sig_r[first:]


def voice_pad(freq, dur_s, gain, warm_hz=1100.0):
    n = int(dur_s * SR)
    t = np.arange(n) / SR
    # Warm detuned stereo pad (fundamental + soft 2nd + 3rd harmonic)
    det = 1.0022
    l = 0.65 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * freq * det * t + 0.4) + 0.12 * np.sin(2 * np.pi * freq * 2.0 * t)
    r = 0.65 * np.sin(2 * np.pi * freq * t + 0.3) + 0.25 * np.sin(2 * np.pi * (freq / det) * t) + 0.12 * np.sin(2 * np.pi * freq * 2.0 * t + 0.5)
    att = min(n // 3, int(0.35 * SR))
    rel = min(n // 2, int(0.65 * SR))
    env = np.ones(n)
    env[:att] = np.sin(0.5 * np.pi * np.linspace(0, 1, att))
    env[-rel:] = np.cos(0.5 * np.pi * np.linspace(0, 1, rel))
    scale = gain * 0.22 * min(1.0, warm_hz / 1100.0)
    return l * env * scale, r * env * scale


def voice_bass(freq, dur_s, gain):
    n = int(dur_s * SR)
    t = np.arange(n) / SR
    sig = 0.78 * np.sin(2 * np.pi * freq * t) + 0.24 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.35) + 0.08 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t / 0.12)
    att = max(1, int(0.015 * SR))
    env = np.exp(-t / max(0.3, dur_s * 0.65))
    env[:att] *= np.linspace(0, 1, att)
    tail = min(n // 4, int(0.04 * SR))
    env[-tail:] *= np.linspace(1, 0, tail)
    s = sig * env * gain * 0.36
    return s, s


def voice_pluck(freq, dur_s, gain, pan=0.0):
    n = int((dur_s + 0.35) * SR)
    t = np.arange(n) / SR
    # Harp/celesta pluck: fast transient + warm harmonic decay
    sig = (0.70 * np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.28)
           + 0.28 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t / 0.14)
           + 0.12 * np.sin(2 * np.pi * freq * 3.0 * t) * np.exp(-t / 0.06))
    att = max(1, int(0.003 * SR))
    sig[:att] *= np.linspace(0, 1, att)
    tail = int(0.02 * SR)
    sig[-tail:] *= np.linspace(1, 0, tail)
    l_g = np.cos((pan + 1.0) * np.pi / 4.0)
    r_g = np.sin((pan + 1.0) * np.pi / 4.0)
    s = sig * gain * 0.26
    return s * l_g, s * r_g


def voice_lead(freq, dur_s, gain):
    n = int((dur_s + 0.45) * SR)
    t = np.arange(n) / SR
    vib = 1.0 + 0.0025 * np.sin(2 * np.pi * 4.8 * t) * np.minimum(1.0, t / 0.35)
    phase = 2 * np.pi * np.cumsum(freq * vib) / SR
    sig = 0.72 * np.sin(phase) + 0.22 * np.sin(2 * phase) * np.exp(-t / 0.6) + 0.06 * np.sin(3 * phase) * np.exp(-t / 0.25)
    att = max(1, int(0.045 * SR))
    rel = min(n // 2, int(0.35 * SR))
    env = np.ones(n)
    env[:att] = np.linspace(0, 1, att)
    env[-rel:] = np.linspace(1, 0, rel)
    s = sig * env * gain * 0.28
    # subtle stereo spread
    return s * 0.96, s * 1.04


def voice_shaker(gain):
    n = int(0.065 * SR)
    t = np.arange(n) / SR
    noise = RNG.standard_normal(n)
    # simple highpass difference
    hp = np.diff(noise, prepend=0.0)
    env = np.exp(-t / 0.016)
    env[:int(0.003 * SR)] *= np.linspace(0, 1, int(0.003 * SR))
    s = hp * env * gain * 0.045
    return s * 0.85, s * 1.05


def voice_harmonic(freq, dur_s, gain):
    n = int(dur_s * SR)
    t = np.arange(n) / SR
    att = int(0.18 * SR)
    env = np.exp(-t / (dur_s * 0.45))
    env[:att] *= np.linspace(0, 1, att)
    tail = int(0.05 * SR)
    env[-tail:] *= np.linspace(1, 0, tail)
    s = np.sin(2 * np.pi * freq * t) * env * gain * 0.22
    return s, s


def apply_simple_reverb(buf, wet=0.28):
    """Lightweight stereo Schroeder-like feedback delay network for warm space."""
    out = buf.copy()
    delays = [int(0.037 * SR), int(0.053 * SR), int(0.079 * SR), int(0.113 * SR)]
    gains = [0.42, 0.36, 0.30, 0.24]
    wet_buf = np.zeros_like(buf)
    for d, g in zip(delays, gains):
        wet_buf[0] += np.roll(buf[0], d) * g + np.roll(buf[1], d + 311) * (g * 0.4)
        wet_buf[1] += np.roll(buf[1], d + 173) * g + np.roll(buf[0], d + 421) * (g * 0.4)
    return out * (1.0 - wet * 0.3) + wet_buf * wet


def normalize_lufs_approx(buf, target_rms_db=-19.0):
    rms = np.sqrt(np.mean(buf ** 2)) + 1e-12
    cur_db = 20.0 * np.log10(rms)
    gain = 10.0 ** ((target_rms_db - cur_db) / 20.0)
    out = buf * gain
    peak = np.max(np.abs(out))
    if peak > 0.70:  # keep peak well below -3 dBFS
        out *= 0.70 / peak
    return out


def save_stereo_wav(path, buf):
    interleaved = np.empty((buf.shape[1] * 2,), dtype=np.int16)
    l = np.clip(buf[0] * 32767.0, -32767, 32767).astype(np.int16)
    r = np.clip(buf[1] * 32767.0, -32767, 32767).astype(np.int16)
    interleaved[0::2] = l
    interleaved[1::2] = r
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(interleaved.tobytes())


def render_stems():
    bed_dorian = np.zeros((2, N_SAMPLES))
    sleep_bed = np.zeros((2, N_SAMPLES))
    arp_shaker = np.zeros((2, N_SAMPLES))
    lead_dorian = np.zeros((2, N_SAMPLES))
    dawn_full = np.zeros((2, N_SAMPLES))

    for b in range(BARS):
        c_dor = CHORDS[b]
        c_dawn = {**c_dor, **DAWN_CHORDS[b]} if b in DAWN_CHORDS else c_dor
        bar_t = b * BAR_SEC

        # 1. Pad + Bass (bed_dorian & sleep & dawn)
        for i, n in enumerate(c_dor["pad"]):
            sl, sr = voice_pad(note_freq(n), 3.6 * SPB, 0.7 if i else 1.0, 1000.0)
            add_stereo_wrap(bed_dorian, bar_t + i * 0.05 * SPB, sl, sr)
        for i, n in enumerate(c_dor["open"]):
            sl, sr = voice_pad(note_freq(n), 3.6 * SPB, 0.7 if i else 1.0, 500.0)
            add_stereo_wrap(sleep_bed, bar_t + i * 0.05 * SPB, sl, sr)
        for i, n in enumerate(c_dawn["pad"]):
            sl, sr = voice_pad(note_freq(n), 3.6 * SPB, 0.7 if i else 1.0, 1600.0)
            add_stereo_wrap(dawn_full, bar_t + i * 0.05 * SPB, sl * 0.55, sr * 0.55)

        for target, c_obj, g_mul in [(bed_dorian, c_dor, 0.40), (sleep_bed, c_dor, 0.34), (dawn_full, c_dawn, 0.42)]:
            sl, sr = voice_bass(note_freq(c_obj["bass"]), 2.5 * SPB, g_mul)
            add_stereo_wrap(target, bar_t, sl, sr)
            sl, sr = voice_bass(note_freq(c_obj["fifth"]), 1.0 * SPB, g_mul * 0.6)
            add_stereo_wrap(target, bar_t + 3.0 * SPB, sl, sr)

        # 2. Arp & Shaker
        for s in range(8):
            k = ARP_PATTERN[s]
            if k < 0:
                continue
            pan = -0.35 + 0.7 * (s / 7.0)
            # dorian arp
            n_dor = up_oct(c_dor["pad"][k], 2 if s == 6 else 1)
            sl, sr = voice_pluck(note_freq(n_dor), 0.29 * SPB, 0.8 if s % 4 else 1.0, pan)
            add_stereo_wrap(arp_shaker, bar_t + (s / 2.0) * SPB, sl, sr)
            # sleep sparse arp
            if (s in (0, 4)) and coin(b, s):
                n_slp = up_oct(c_dor["pad"][k], 1)
                sl, sr = voice_pluck(note_freq(n_slp), 0.29 * SPB, 0.35, pan * 0.5)
                add_stereo_wrap(sleep_bed, bar_t + (s / 2.0) * SPB, sl, sr)
            # dawn arp
            n_dwn = up_oct(c_dawn["pad"][k], 1)
            sl, sr = voice_pluck(note_freq(n_dwn), 0.29 * SPB, 0.36 * (0.8 if s % 4 else 1.0), pan)
            add_stereo_wrap(dawn_full, bar_t + (s / 2.0) * SPB, sl, sr)

        for s in range(4):
            sl, sr = voice_shaker(1.0 if s == 3 else 0.75)
            add_stereo_wrap(arp_shaker, bar_t + (s + 0.5) * SPB, sl, sr)
            add_stereo_wrap(dawn_full, bar_t + (s + 0.5) * SPB, sl * 0.45, sr * 0.45)

        # 3. Lead (dorian + dawn)
        for lb, beat, note, length in LEAD:
            if lb != b:
                continue
            sl, sr = voice_lead(note_freq(note), length * SPB, 1.0)
            add_stereo_wrap(lead_dorian, bar_t + beat * SPB, sl, sr)

            lift = DAWN_LEAD.get((lb, beat))
            dn_note, dn_len = lift if lift else (note, length)
            sl_d, sr_d = voice_lead(note_freq(dn_note), dn_len * SPB, 0.42)
            add_stereo_wrap(dawn_full, bar_t + beat * SPB, sl_d, sr_d)

        # 4. Dawn sine harmonic
        if b % 2 == 0:
            sl, sr = voice_harmonic(note_freq(HARMONIC[(b // 2) % 4]), 3.5 * SPB, 0.25)
            add_stereo_wrap(dawn_full, bar_t, sl, sr)

    stems = {
        "bed_dorian": normalize_lufs_approx(apply_simple_reverb(bed_dorian, 0.25), -19.0),
        "top_dorian": normalize_lufs_approx(apply_simple_reverb(arp_shaker, 0.18), -19.5),
        "lead_dorian": normalize_lufs_approx(apply_simple_reverb(lead_dorian, 0.30), -19.0),
        "sleep": normalize_lufs_approx(apply_simple_reverb(sleep_bed, 0.38), -21.0),
        "dawn": normalize_lufs_approx(apply_simple_reverb(dawn_full, 0.30), -18.5),
    }

    out_dir = os.path.join(os.path.dirname(__file__), "_wav_bgm")
    os.makedirs(out_dir, exist_ok=True)
    for name, buf in stems.items():
        p = os.path.join(out_dir, f"{name}.wav")
        save_stereo_wav(p, buf)
        print(f"Generated {name}.wav: {N_SAMPLES} samples ({N_SAMPLES/SR:.5f}s), peak={20*np.log10(np.max(np.abs(buf))+1e-9):.2f} dBFS")


if __name__ == "__main__":
    render_stems()
