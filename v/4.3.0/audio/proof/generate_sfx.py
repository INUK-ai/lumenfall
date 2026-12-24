"""
LUMENFALL — Procedural DSP SFX Generator (made for this game).
Generates 9 mono 44100 Hz WAV files for conversion to AAC-LC .m4a.
"""
import os
import wave
import numpy as np

SR = 44100
RNG = np.random.default_rng(20261207)


def one_pole_lp(x, cutoff_hz):
    """Simple 1-pole lowpass filter (time-invariant or array)."""
    y = np.empty_like(x)
    if np.ndim(cutoff_hz) == 0:
        a = 1.0 - np.exp(-2.0 * np.pi * cutoff_hz / SR)
        acc = 0.0
        for i in range(len(x)):
            acc += a * (x[i] - acc)
            y[i] = acc
    else:
        a = 1.0 - np.exp(-2.0 * np.pi * np.clip(cutoff_hz, 20.0, SR * 0.45) / SR)
        acc = 0.0
        for i in range(len(x)):
            acc += a[i] * (x[i] - acc)
            y[i] = acc
    return y


def one_pole_hp(x, cutoff_hz):
    return x - one_pole_lp(x, cutoff_hz)


def bp_sweep(x, f_start, f_end, q_passes=2):
    t = np.linspace(0.0, 1.0, len(x), endpoint=False)
    freqs = f_start * ((f_end / f_start) ** t)
    y = x.copy()
    for _ in range(q_passes):
        y = one_pole_lp(one_pole_hp(y, freqs * 0.7), freqs * 1.4)
    return y


def phase_from_freq(freqs):
    return 2.0 * np.pi * np.cumsum(freqs) / SR


def env_attack_exp(n, attack_s, decay_tau_s):
    t = np.arange(n) / SR
    att_n = max(1, int(attack_s * SR))
    env = np.exp(-t / decay_tau_s)
    env[:att_n] *= np.linspace(0.0, 1.0, att_n)
    # smooth tail to 0 in last 5ms
    tail_n = min(n // 4, int(0.005 * SR))
    if tail_n > 1:
        env[-tail_n:] *= np.linspace(1.0, 0.0, tail_n)
    return env


def pink_noise(n):
    white = RNG.standard_normal(n)
    # Voss-McCartney / simple 3-pole approximation
    b0 = one_pole_lp(white, 200.0) * 0.5
    b1 = one_pole_lp(white, 1000.0) * 0.35
    b2 = one_pole_lp(white, 4000.0) * 0.15
    p = b0 + b1 + b2 + white * 0.1
    return p / (np.max(np.abs(p)) + 1e-9)


def normalize_peak(x, target_db=-4.0):
    peak = np.max(np.abs(x))
    if peak < 1e-9:
        return x
    target_amp = 10.0 ** (target_db / 20.0)
    return x * (target_amp / peak)


def save_wav(path, x):
    x16 = np.clip(x * 32767.0, -32767, 32767).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(x16.tobytes())


def make_dash():
    n = int(0.19 * SR)
    t = np.arange(n) / SR
    noise = bp_sweep(pink_noise(n), 2200.0, 320.0, 2)
    freqs = 290.0 * ((65.0 / 290.0) ** (t / 0.19))
    body = np.sin(phase_from_freq(freqs))
    sig = (noise * 0.75 + body * 0.45) * env_attack_exp(n, 0.002, 0.065)
    return normalize_peak(sig, -5.5)


def make_swing():
    n = int(0.125 * SR)
    t = np.arange(n) / SR
    # swoosh up then down
    f_curve = 650.0 + 1700.0 * np.sin(np.pi * t / 0.125)
    noise = one_pole_lp(one_pole_hp(pink_noise(n), f_curve * 0.65), f_curve * 1.45)
    body = np.sin(phase_from_freq(190.0 * ((80.0 / 190.0) ** (t / 0.125))))
    sig = (noise * 0.85 + body * 0.3) * env_attack_exp(n, 0.002, 0.045)
    return normalize_peak(sig, -5.5)


def make_hit():
    n = int(0.145 * SR)
    t = np.arange(n) / SR
    # crisp transient crack
    crack = one_pole_hp(RNG.standard_normal(n), 1200.0) * np.exp(-t / 0.008)
    # heavy punch body
    freqs = 150.0 * ((38.0 / 150.0) ** np.minimum(1.0, t / 0.09))
    body = np.sin(phase_from_freq(freqs)) * np.exp(-t / 0.042)
    mid = np.tanh(2.2 * (body + crack * 0.65))
    sig = mid * env_attack_exp(n, 0.001, 0.055)
    return normalize_peak(mid_sig := sig, -7.0)


def make_hurt():
    n = int(0.30 * SR)
    t = np.arange(n) / SR
    f1 = 165.0 * ((52.0 / 165.0) ** (t / 0.30))
    f2 = 174.0 * ((55.0 / 174.0) ** (t / 0.30))
    # bandlimited-ish saw via 5 harmonics
    p1, p2 = phase_from_freq(f1), phase_from_freq(f2)
    osc = np.zeros(n)
    for k in range(1, 6):
        osc += (np.sin(k * p1) + np.sin(k * p2)) / k
    osc = one_pole_lp(osc, 1400.0 * np.exp(-t / 0.18) + 220.0)
    grit = bp_sweep(RNG.standard_normal(n), 1800.0, 400.0) * (np.exp(-t / 0.025) + 0.5 * np.exp(-np.maximum(0.0, t - 0.055) / 0.03))
    sig = (osc * 0.55 + grit * 0.45) * env_attack_exp(n, 0.0015, 0.11)
    return normalize_peak(mid_sig := sig, -7.0)


def make_land():
    n = int(0.075 * SR)
    t = np.arange(n) / SR
    thump = np.sin(phase_from_freq(92.0 * ((36.0 / 92.0) ** (t / 0.075)))) * np.exp(-t / 0.024)
    gravel = one_pole_lp(one_pole_hp(pink_noise(n), 180.0), 1100.0) * np.exp(-t / 0.018)
    sig = (thump * 0.7 + gravel * 0.5) * env_attack_exp(n, 0.001, 0.03)
    return normalize_peak(sig, -4.2)


def make_kindle():
    n = int(0.78 * SR)
    t = np.arange(n) / SR
    # initial spark crackle + warm rising fifth + octave shimmer
    spark = one_pole_hp(RNG.standard_normal(n), 2400.0) * np.exp(-t / 0.022)
    air = bp_sweep(pink_noise(n), 600.0, 2600.0) * np.exp(-t / 0.16)
    f_main = 392.0 * ((587.33 / 392.0) ** np.minimum(1.0, t / 0.22))
    warm = np.sin(phase_from_freq(f_main)) * 0.65 + np.sin(phase_from_freq(f_main * 2.0)) * 0.25
    halo = np.sin(2.0 * np.pi * 784.0 * np.maximum(0.0, t - 0.07)) * np.exp(-np.maximum(0.0, t - 0.07) / 0.26)
    halo[t < 0.07] = 0.0
    sig = (spark * 0.4 + air * 0.35 + warm * np.exp(-t / 0.24) + halo * 0.45) * env_attack_exp(n, 0.002, 0.28)
    return normalize_peak(sig, -5.5)


def make_gloom():
    n = int(0.38 * SR)
    t = np.arange(n) / SR
    flutter = 0.55 + 0.45 * np.sin(2.0 * np.pi * 26.0 * t)
    wing = bp_sweep(pink_noise(n), 1500.0, 380.0) * flutter
    f = 510.0 * ((165.0 / 510.0) ** (t / 0.38))
    mod = 45.0 * np.sin(2.0 * np.pi * 34.0 * t)
    eerie = np.sin(phase_from_freq(f + mod)) * 0.5 + np.sin(phase_from_freq(f * 0.5)) * 0.4
    sig = (wing * 0.55 + eerie * 0.5) * env_attack_exp(n, 0.002, 0.14)
    return normalize_peak(sig, -5.5)


def make_clink():
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    strike = one_pole_hp(RNG.standard_normal(n), 3200.0) * np.exp(-t / 0.003)
    partials = [(1180.0, 0.55, 0.055), (1760.0, 0.40, 0.075), (2890.0, 0.25, 0.045), (4120.0, 0.15, 0.03)]
    ring = np.zeros(n)
    for freq, amp, tau in partials:
        ring += amp * np.sin(2.0 * np.pi * freq * t) * np.exp(-t / tau)
    sig = (strike * 0.45 + ring * 0.7) * env_attack_exp(n, 0.0008, 0.085)
    return normalize_peak(sig, -5.5)


def make_bell():
    n = int(3.10 * SR)
    t = np.arange(n) / SR
    # Soft wooden/felt clapper strike
    clapper = one_pole_lp(one_pole_hp(RNG.standard_normal(n), 300.0), 1800.0) * np.exp(-t / 0.008)
    # Deep belfry bell partials based on G2 (98 Hz)
    partials = [
        (98.0, 0.75, 1.45),
        (98.4, 0.30, 1.40),   # subtle beating
        (196.0, 0.55, 1.15),
        (233.1, 0.32, 0.85),  # minor third tierce
        (293.7, 0.38, 0.75),  # fifth
        (392.0, 0.28, 0.55),  # nominal
        (587.3, 0.14, 0.35),
        (784.0, 0.08, 0.22),
    ]
    bell = np.zeros(n)
    for freq, amp, tau in partials:
        bell += amp * np.sin(2.0 * np.pi * freq * t) * np.exp(-t / tau)
    sig = (clapper * 0.22 + bell) * env_attack_exp(n, 0.002, 1.35)
    return normalize_peak(sig, -5.5)


GENERATORS = {
    "dash": make_dash,
    "swing": make_swing,
    "hit": make_hit,
    "hurt": make_hurt,
    "land": make_land,
    "kindle": make_kindle,
    "gloom": make_gloom,
    "clink": make_clink,
    "bell": make_bell,
}


def main():
    out_dir = os.path.join(os.path.dirname(__file__), "_wav_sfx")
    os.makedirs(out_dir, exist_ok=True)
    for name, fn in GENERATORS.items():
        x = fn()
        save_wav(os.path.join(out_dir, f"{name}.wav"), x)
        print(f"Generated {name}.wav: {len(x)/SR:.4f}s, peak={20*np.log10(np.max(np.abs(x))+1e-9):.2f} dBFS")


if __name__ == "__main__":
    main()
