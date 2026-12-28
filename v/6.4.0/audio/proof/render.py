"""
LUMENFALL — scores into sound (v6.4). `python audio/proof/render.py [piece …] [--out DIR] [--encode]`
Every loop is written in a circle: what rings past the end is laid on the beginning. Then the room, then the level.
"""
import json, os, subprocess, sys, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import library as V
from scores import PIECES, chords_of, lead_of

SR = V.SR
HERE = os.path.dirname(os.path.abspath(__file__))
UP = lambda note, o: note[:-1] + str(int(note[-1]) + o)
TAIL = 3.0                                                                      # a melody is not written in a circle: it has its own last breath


class Loop:
    def __init__(self, seconds, seed, once=False):
        self.once = once                                                        # a melody is played once: what is before its beginning or after its end is not turned round
        self.n = int(round(seconds * SR / 1024)) * 1024                         # whole blocks of the codec, so that both ends of a loop are coded alike
        self.buf = np.zeros((2, self.n))
        self.rng = np.random.default_rng(seed)

    def put(self, at, sig, gain):
        i = int(round(at * SR))
        if self.once:
            i = max(0, i)
            sig = sig[:, :max(0, self.n - i)]
        i %= self.n
        k = 0
        while k < sig.shape[1]:
            m = min(sig.shape[1] - k, self.n - i)
            self.buf[:, i:i + m] += sig[:, k:k + m] * gain
            k += m
            i = 0


def human(rng, at, vel):
    """Nobody plays on the line, or twice as loud."""
    return at + np.clip(rng.normal(0, .010), -.022, .022), vel * (1 + np.clip(rng.normal(0, .13), -.28, .28))


TAKES = {}
LIGHT = ("harp", "bigharp", "strum", "kalimba", "marimba", "vibes", "piano", "glock", "shaker")


def take(name, f, ln, rng, kw, k, v=1.0):
    """One of three takes of a note: played once, kept, and used again (never the same take twice running). How hard it is played
    chooses the recording, in three steps; the rest of the loudness is laid on by the caller."""
    if name == "section":
        name = "cello" if f < 190 else "viola"
    kw = {**kw, "soft": round(min(1, kw.get("soft", 0) + (.0 if v > .85 else .25 if v > .6 else .5)), 2)}
    key = (name, round(f, 3), round(ln, 4), k % 3, tuple(sorted(kw.items())))
    if key not in TAKES:
        TAKES[key] = V.play(name, f, ln, 1.0, rng, **kw)
    return TAKES[key]


def play_part(L, p, part, spb):
    name, args, gain, steps = part[:4]
    bars = part[4] if len(part) > 4 else None
    chords, beats, rng = chords_of(p), p["beats"], L.rng
    N = len(chords)
    sway = np.random.default_rng(N * 31 + beats).normal(0, 1, N)                # (all the players of a piece lean the same way in the same bar)
    phrase = lambda b: 1 + .22 * np.sin(np.pi * ((b % 4) + .5) / 4) - .11 + .05 * np.clip(sway[b], -1.5, 1.5)   # four bars breathe in and out
    lilt = lambda b, at: .014 * spb * np.sin(2 * np.pi * at / beats) + (.03 * spb * (at / beats) ** 3 if b % 4 == 3 else 0)   # a bar leans forward and settles; the last of four takes its time
    if steps in ("pad", "open"):                                                # (open: only the root and the fifth, the room with the warmth taken out)
        for b, c in enumerate(chords):
            for i, n in enumerate(c["pad"] if steps == "pad" else [c["pad"][0], UP(c["fifth"], 1) if V.midi(c["fifth"]) < V.midi(c["pad"][0]) else c["fifth"]]):
                pan = (i - 1.5) * .22
                sig = take(name, V.freq(n), beats * spb * .96, rng, args, b)
                sig = np.stack([sig[0] * (1 - pan * .5), sig[1] * (1 + pan * .5)])
                L.put(b * beats * spb + i * .02, sig, gain * .5 * (1 if i == 0 else .78) * phrase(b))
        return
    if steps == "high":                                                         # one long note over each two bars, by step
        line = []
        for b in range(0, N, 2):
            tones = [UP(n, 1) for n in chords[b]["pad"]] + chords[b]["pad"]
            prev = V.midi(line[-1]) if line else V.midi("A4")
            line.append(min(tones, key=lambda n: (abs(V.midi(n) - prev) + (4 if line and n == line[-1] else 0), n)))
            L.put(b * beats * spb, V.play(name, V.freq(line[-1]), 2 * beats * spb * .94, 1.0, rng, **args), gain * .6)
        return
    if steps == "climb":                                                        # the keeper's tune upside down: long, short, middle, going up
        scale = "CDEFGAB"
        def step(note, k):
            i = scale.index(note[0]) + 7 * int(note[1:]) + k
            return scale[i % 7] + str(i // 7)
        for b, c in enumerate(chords):
            r = c["bass"]
            rows = [(0, 0, 1.4, 1), (1.5, 1, .4, .7), (2, 2, .8, .95), (3, 0, .4, .7), (3.5, 4, .4, .8)] if b % 2 == 0 else [(0, 0, 1.4, 1), (1.5, 1, .4, .7), (2, 2, 1.7, .95)]
            for at, k, ln, v in rows:
                a, v = human(rng, (b * beats + at) * spb, v)
                L.put(a, take(name, V.freq(step(r, k)), ln * spb, rng, args, b), gain * v)
        return
    for b, c in enumerate(chords):
        if bars is not None and b not in bars:
            continue
        for at, k, o, ln, v in steps:
            n = c["bass"] if k == "r" else c["fifth"] if k == "f" else c["pad"][k]
            f = 1.0 if V.INSTRUMENTS.get(name, (0, 0, 0))[2] == "hit" else V.freq(UP(n, o))   # (a drum is not in the key)
            if name in LIGHT and at > 0 and v < .75 and rng.random() < .14:
                continue                                                        # a hand leaves a light note out now and then
            a, v = human(rng, (b * beats + at) * spb + (0 if f == 1.0 else lilt(b, at)), v * phrase(b))
            kw = dict(args)
            if name in LIGHT and k not in ("r", "f"):
                kw["pan"] = (-.42, .3, -.18, .46)[k]
            L.put(a, take(name, f, ln * spb, rng, kw, b, v), gain * v)


def play_lead(L, p, voice, spb, which="lead"):
    name, args, gain = voice
    rows = lead_of(p, which)
    for i, (b, at, n, ln) in enumerate(rows):
        a, v = human(L.rng, (b * p["beats"] + at) * spb, .86 + .12 * min(1, ln / 2) + .04 * (V.midi(n) - 72) / 12)
        nxt = rows[i + 1] if i + 1 < len(rows) else None
        prev = rows[i - 1] if i else None
        touch = lambda x, y: x and y and abs((y[0] - x[0]) * p["beats"] + y[1] - x[1] - x[3]) < 1e-6
        slur, tied = touch(prev, (b, at)), touch((b, at, n, ln), nxt)
        bow = V.INSTRUMENTS[name][2] == "bow"
        y = V.play(name, V.freq(n), ln * spb * (1.02 if tied else .90), v, L.rng, **args, **({"slur": True} if bow and slur and prev[2] != n else {}))
        if bow and ln * spb > .5:                                               # a long note is leaned into and let go
            t = np.linspace(0, 1, y.shape[1])
            y = y * (.80 + .26 * np.sin(np.pi * t ** .7))
        L.put(a, y, gain)


LEVELS = {"one": -20, "two": -23.5, "three": -26.5, "bed": -23.2, "top": -25, "sleep": -21.5, "voice": -19.5}   # a melody stands in front of what carries it


def yield_to(x, hz=900, db=3):
    """What carries a melody leaves room where it sings: 3 dB less around 900 Hz, wide. The upper stages of a fight leave the
    low middle to the first."""
    X = np.fft.rfft(x)
    f = np.maximum(np.fft.rfftfreq(x.shape[1], 1 / SR), 1)
    return np.fft.irfft(X * 10 ** (-db / 20 * np.exp(-.5 * (np.log2(f / hz) / .9) ** 2)), x.shape[1])


def level(buf, rms_db, peak=.55):
    x = buf - buf.mean(axis=1, keepdims=True)
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(x.shape[1], 1 / SR)
    X *= 1 / (1 + (48 / np.maximum(f, 1)) ** 6)                                 # nothing under the note of the lowest string
    x = np.fft.irfft(X, x.shape[1])
    g = 10 ** (rms_db / 20) / (np.sqrt(np.mean(x ** 2)) + 1e-12)
    x = x * g
    a = np.abs(x).max(0)                                                        # a hand on the fader: it is down before the peak comes, and slow to rise
    need = np.minimum(1, peak / np.maximum(a, 1e-9))
    k = int(.004 * SR)
    m = x.shape[1] // k
    low = np.minimum.reduce([np.roll(np.append(need[:m * k].reshape(m, k).min(1), need[m * k:].min() if m * k < len(need) else 1), s) for s in (-1, 0, 1)])
    for _ in range(2):                                                          # (twice round: a loop has no first moment)
        g = low[-1]
        for i in range(len(low)):
            g = low[i] = min(low[i], g + (1 - g) * .035)
    at = (np.arange(len(low)) + .5) * k
    return x * np.minimum(need, np.interp(np.arange(x.shape[1]), at, low, period=len(low) * k))


def stems_of(key):
    p = PIECES[key]
    TAKES.clear()
    spb = 60 / p["bpm"]
    sec = len(chords_of(p)) * p["beats"] * spb
    seed = 6400 + 17 * list(PIECES).index(key)
    s, wet, dark = p["room"]
    out = {}
    for i, (nm, parts) in enumerate((p["layers"] if "layers" in p else {"bed": p["parts"]}).items()):
        L = Loop(sec, seed + i)
        balance = []
        for part in parts:
            was = L.buf.copy()
            play_part(L, p, part, spb)
            balance.append((part[0], 10 * np.log10(np.mean((L.buf - was) ** 2) + 1e-12)))
        top = max(v for _, v in balance)
        print(f"{key}_{nm}", " ".join(f"{n} {v - top:.0f}" for n, v in balance), flush=True)   # how far under the loudest each player is, in dB
        x = V.room(L.buf, s, wet, dark)
        out[f"{key}_{nm}"] = level(yield_to(x) if nm in ("bed", "top") else yield_to(x, 230, 6) if nm in ("two", "three") else x, LEVELS.get(nm, -20))
    for i, which in enumerate(w for w in ("lead", "lead2") if w in p):
        L = Loop(sec + TAIL, seed + 5 + i, once=True)                                      # (longer than the loop: the player starts it anew each time it sings)
        play_lead(L, p, p.get("voice2", p["voice"]) if i else p["voice"], spb, which)
        x = V.room(np.pad(L.buf, ((0, 0), (0, int((s + 1) * SR)))), s, wet * 1.1, dark)[:, :L.n]   # (the room is a circle: silence enough that its end does not come round to the first note)
        x = level(x, LEVELS["voice"], .5)
        x[:, :132] *= np.linspace(0, 1, 132)
        k = int(.4 * SR)
        x[:, -k:] *= np.cos(.5 * np.pi * np.linspace(0, 1, k)) ** 2
        out[f"{key}_voice" + ("2" if i else "")] = np.stack([x.mean(0)] * 2)    # one place in the room: a single channel, half the memory
    return out


def save(path, x):
    d = np.clip(x.T * 32767, -32767, 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(d.tobytes())


def job(a):
    key, out = a
    done = []
    for nm, x in stems_of(key).items():
        save(os.path.join(out, nm + ".wav"), x)
        done.append((nm, x.shape[1]))
    return done


if __name__ == "__main__":
    args = sys.argv[1:]
    out = args[args.index("--out") + 1] if "--out" in args else os.path.join(HERE, "_wav")
    keys = [a for a in args if a in PIECES] or list(PIECES)
    os.makedirs(out, exist_ok=True)
    with ProcessPoolExecutor(min(6, max(1, (os.cpu_count() or 2) - 2))) as ex:
        for r in ex.map(job, [(k, out) for k in keys]):
            for nm, n in r:
                print(nm, n, f"{n / SR:.3f}s", flush=True)
