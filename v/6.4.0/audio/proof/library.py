"""
LUMENFALL — the instruments (v6.4). Real ones, recorded: the two libraries of Versilian Studios, both CC0 (public domain):
  VSCO 2 Community Edition   https://github.com/sgossner/VSCO-2-CE
  Versilian Community Sample Library   https://github.com/sgossner/VCSL
They are not in this repository (`LIB` says where they were put; `python audio/proof/library.py` lists what is used and checks it).

What a recording is called and what it sounds are two things: every library counts its octaves differently, and an old harp is a
few cents off. So each file's pitch, first sound and loudness are measured once and kept in `library.json`.
"""
import json, os, re, sys, wave
from concurrent.futures import ProcessPoolExecutor
import numpy as np

SR = 44100
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get("LUMEN_LIB", os.path.join(HERE, "..", "..", "shots", "next", "v64", "lib"))
INDEX = os.path.join(HERE, "library.json")
S, A, I, M, C = "VSCO-2-CE/", "VCSL/Aerophones/Edge-blown Aerophones/", "VCSL/Idiophones/Struck Idiophones/", "VCSL/Membranophones/Struck Membranophones/", "VCSL/Chordophones/"
# name: folder, which files, how it is played (bow: as long as it is held; ring: until it has died; hit: no pitch), lowest note it has
INSTRUMENTS = {
    "bass": (S + "Strings/Solo Contrabass/SusVib", "", "bow", "E1"), "basspizz": (S + "Strings/Solo Contrabass/Pizz", "", "ring", "E1"),
    "cello": (S + "Strings/Cello Section/susvib", "", "bow", "C2"), "cellopizz": (S + "Strings/Cello Section/pizzT", "", "ring", "C2"),
    "cellospic": (S + "Strings/Cello Section/spic", "", "ring", "C2"), "cellotrem": (S + "Strings/Cello Section/trem", "", "bow", "C2"),
    "viola": (S + "Strings/Viola Section/susvib", "", "bow", "C3"), "violaspic": (S + "Strings/Viola Section/spic", "", "ring", "C3"), "violapizz": (S + "Strings/Viola Section/pizz", "", "ring", "C3"),
    "violins": (S + "Strings/Violin Section/susVib", "", "bow", "G3"), "violin": (S + "Strings/Solo Violin/Arco Vib", "", "bow", "G3"),
    "horn": (S + "Brass/F Horn/sus", "", "bow", None), "trombone": (S + "Brass/Tenor Trombone/stac", "", "ring", None),
    "flute": (S + "Woodwinds/Flute/susvib", "", "bow", "C4"), "clarinet": (S + "Woodwinds/Clarinet/susLong", "", "bow", None), "oboe": (S + "Woodwinds/Oboe/Vib", "", "bow", None),
    "piano": (S + "Keys/Upright Nr1", "", "ring", None),
    "altorec": (A + "Baroque Alto Recorder/SusVib", "", "bow", None), "tenorrec": (A + "Baroque Tenor Recorder/SusVib", "", "bow", None), "bassrec": (A + "Baroque Bass Recorder/SusVib", "", "bow", None),
    "soprec": (A + "Baroque Soprano Recorder/Sustain", "", "bow", None), "ocarina": (A + "Ocarina, Typical/Sustains/SusVib", "", "bow", None),
    "organ": (A + "Pipe Organ/Quiet", "", "bow", None), "pedal": (A + "Pipe Organ/Quiet Pedal", "", "bow", None),
    "harp": (C + "Composite Chordophones/Folk Harp", "", "ring", None), "bigharp": (C + "Composite Chordophones/Concert Harp", "", "ring", None),
    "strum": (C + "Composite Chordophones/Strumstick/Finger", "", "ring", None), "psaltery": (C + "Zithers/Psaltery, Bowed and Plucked/LongBow", "", "bow", None),
    "wine": ("VCSL/Idiophones/Friction Idiophones/Wine Glasses/Sustains/Slow", "", "bow", None),
    "kalimba": ("VCSL/Idiophones/Plucked Idiophones/Kalimba, Kenya", "", "ring", None),
    "chimes": (I + "Hand Chimes", "", "ring", None), "marimba": (I + "Marimba", "", "ring", None), "tubular": (I + "Tubular Bells 1", "", "ring", None),
    "glock": (I + "Glockenspiel", "soft|medium", "ring", None),
    "vibes": (I + "Vibraphone/Soft Mallets", "", "ring", None), "vibesbow": (I + "Vibraphone/Bowed", "", "bow", None),
    "frame": (M + "Frame Drum", r"HDrumL_Hand|HDrumL_Hit_", "hit", None), "framelet": (M + "Frame Drum", r"HDrumS_Hit", "hit", None), "darbuka": (M + "Darbuka", "", "hit", None),
    "bigdrum": (M + "Bass Drum 2", "hit", "hit", None), "timpani": (M + "Timpani 1/Hit", r"Timpani[12]_", "hit", None),
    "shaker": (I + "Shaker, Small", "Double|Faster", "hit", None), "tamb": (I + "Tambourine 1", "Hit|Shake", "hit", None), "brake": (I + "Brake Drum", "Hammer", "hit", None),
}
NAMES = {"C": 0, "C#": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4, "F": 5, "F#": 6, "G": 7, "G#": 8, "A": 9, "A#": 10, "Bb": 10, "B": 11}


def midi(name):
    m = re.match(r"^([A-G][#b]?)(-?\d+)$", name)
    return (int(m.group(2)) + 1) * 12 + NAMES[m.group(1)]


def freq(name):
    return 440.0 * 2.0 ** ((midi(name) - 69) / 12.0)


def read(path, limit=None):
    with wave.open(path, "rb") as w:
        n, ch, wd, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
        b = w.readframes(n if limit is None else min(n, int(limit * sr)))
    if wd == 2:
        x = np.frombuffer(b, "<i2").astype(np.float32) / 32768
    elif wd == 3:
        a = np.frombuffer(b, np.uint8).reshape(-1, 3)
        x = ((a[:, 0].astype(np.int32) << 8) | (a[:, 1].astype(np.int32) << 16) | (a[:, 2].astype(np.int32) << 24)).astype(np.float32) / 2 ** 31
    else:
        x = np.frombuffer(b, "<i4").astype(np.float32) / 2 ** 31
    x = x.reshape(-1, ch).T
    return (np.stack([x[0], x[0]]) if ch == 1 else x[:2]), sr


def pitch_of(x, sr, about):
    """The pitch near `about` (Hz, right to within an octave either way): which multiple of a comb of partials has most of the sound."""
    n = min(len(x), int(1.2 * sr))
    X = np.abs(np.fft.rfft(x[:n] * np.hanning(n), 1 << 18))
    df = sr / (1 << 18)
    best = (0, about)
    for octave in (-2, -1, 0, 1, 2):
        base = about * 2.0 ** octave
        if not 24 < base < 5000:
            continue
        for cents in range(-70, 71, 2):
            f = base * 2 ** (cents / 1200)
            ks = np.arange(1, 9)
            ks = ks[ks * f < min(9000, sr / 2.2)]
            i = np.round(ks * f / df).astype(int)
            on = np.maximum.reduce([X[i - 1], X[i], X[i + 1]])
            half = np.round((ks - .5) * f / df).astype(int)
            score = np.sum(np.sqrt(on) / ks ** .35) - .9 * np.sum(np.sqrt(np.maximum.reduce([X[half - 1], X[half], X[half + 1]])) / ks ** .35)
            score *= 1 + .25 * (X[i[0]] > .08 * X[i].max())
            if score > best[0]:
                best = (score, f)
    return best[1]


RIGID = re.compile("Kalimba|Hand Chimes|Glockenspiel|Vibraphone|Marimba|Wine")                 # (bars and tongues: their partials are no comb, only the lowest counts)


def lowest_of(x, sr, about):
    n = min(len(x), int(1.5 * sr))
    X = np.abs(np.fft.rfft(x[:n] * np.hanning(n), 1 << 19))
    df, best = sr / (1 << 19), (0, about)
    for octave in (-1, 0, 1, 2):
        a, b = (int(about * 2.0 ** (octave + c / 1200) / df) for c in (-90, 90))
        if b < len(X) and X[a:b].max() > best[0]:
            best = (X[a:b].max(), (a + int(X[a:b].argmax())) * df)
    return best[1]


def measure(a):
    path, how = a
    x, sr = read(os.path.join(LIB, path), 6)
    m = x.mean(0)
    env = np.abs(m)
    top = env.max()
    first = int(np.argmax(env > top * .02))
    block = int(.02 * sr)
    rows = m[first:first + (len(m) - first) // block * block].reshape(-1, block)
    r = np.sqrt((rows ** 2).mean(1))
    loud = float(np.sort(r)[-max(4, len(r) // 3):].mean()) if how == "bow" else float(np.sqrt((m[first:first + int(.35 * sr)] ** 2).mean()))
    out = {"start": round(max(0, first / sr - .004), 4), "loud": round(loud, 6), "sr": sr, "seconds": round(wave.open(os.path.join(LIB, path)).getnframes() / sr, 3)}
    if how == "hit" and re.search("Frame|Bass Drum|Timpani", path):              # the note of the skin itself
        n = min(len(m) - first, int(1.0 * sr))
        X = np.abs(np.fft.rfft(m[first:first + n] * np.exp(-np.arange(n) / (.4 * sr)), 1 << 18))
        a, b = int(38 * (1 << 18) / sr), int(400 * (1 << 18) / sr)
        out["f"] = round(float((a + X[a:b].argmax()) * sr / (1 << 18)), 2)
    if how != "hit":
        got = re.findall(r"(?:^|_)([A-G]#?)(-?\d)(?=[_.])", os.path.basename(path))
        note, o = got[0]
        at = first + int((.35 if how == "bow" else .06) * sr)
        out["f"] = round(float((lowest_of if RIGID.search(path) else pitch_of)(m[at:], sr, freq(note + o))), 3)
    return path, out


def index(write=True):
    jobs = []
    for name, (folder, which, how, low) in INSTRUMENTS.items():
        d = os.path.join(LIB, folder)
        for f in sorted(os.listdir(d)):
            if f.lower().endswith(".wav") and (not which or re.search(which, f)):
                jobs.append((folder + "/" + f, how))
    with ProcessPoolExecutor(6) as ex:
        got = dict(ex.map(measure, sorted(set(jobs)), chunksize=16))
    out = {}
    for name, (folder, which, how, low) in INSTRUMENTS.items():
        rows = [{"file": p.rsplit("/", 1)[1], **got[p]} for p, _ in jobs if p.rsplit("/", 1)[0] == folder and (not which or re.search(which, p.rsplit("/", 1)[1]))]
        if how != "hit":                                                        # one library, one way of counting: the octave most of its files say
            shift = [round(np.log2(r["f"] / freq("".join(re.findall(r"(?:^|_)([A-G]#?)(-?\d)(?=[_.])", r["file"])[0])))) for r in rows]
            o = max(set(shift), key=shift.count)
            if low:
                lowest = min(freq("".join(re.findall(r"(?:^|_)([A-G]#?)(-?\d)(?=[_.])", r["file"])[0])) for r in rows)
                o = round(np.log2(freq(low) / lowest))
            for r, s in zip(rows, shift):
                r["f"] = round(r["f"] * 2.0 ** (o - s), 3)
        out[name] = {"folder": folder, "how": how, "files": rows}
    if write:
        json.dump(out, open(INDEX, "w", encoding="utf8"), indent=0)
    return out


_index, _files = None, {}
DRUM_NOTES = (2, 4, 9)                                                         # D, E and A are in every piece


def shelf():
    global _index
    if _index is None:
        _index = json.load(open(INDEX, encoding="utf8"))
    return _index


def recording(folder, r):
    key = folder + "/" + r["file"]
    if key not in _files:
        x, sr = read(os.path.join(LIB, key), 14)
        _files[key] = x[:, int(r["start"] * sr):]
    return _files[key]


def at_pitch(x, ratio, n, offset=0.0):
    """Read the tape faster or slower (four points around each place)."""
    p = offset + np.arange(n) * ratio
    p = p[p < x.shape[1] - 3]
    i = p.astype(np.int64)
    f = (p - i).astype(np.float32)
    i = np.maximum(i, 1)
    a, b, c, d = x[:, i - 1], x[:, i], x[:, i + 1], x[:, np.minimum(i + 2, x.shape[1] - 1)]
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


def held(x, need, ratio):
    """A bowed or blown note longer than its recording: its middle is laid over itself until it is long enough."""
    have = int((x.shape[1] - 4) / ratio)
    if have >= need:
        return x
    sr = SR
    a, b = int(x.shape[1] * .35), int(x.shape[1] * .85)
    k = min(int(.35 * sr), (b - a) // 3)
    mid = x[:, a:b]
    out = x[:, :b]
    w = np.sin(.5 * np.pi * np.linspace(0, 1, k)) ** 1.0
    while out.shape[1] / ratio < need + 8:
        out = np.concatenate([out[:, :-k], out[:, -k:] * w[::-1] + mid[:, :k] * w, mid[:, k:]], 1)
    return out


def play(name, f, ln, vel, rng, pan=0.0, soft=0.0, slur=False, rel=None, attack=None, ring=1.0, wide=1.0, lp=None):
    """One note. `soft` 0…1 leans on the quieter takes, `slur` comes out of the note before without a new attack, `lp` is how far off
    the microphone stands (what is above it is lost on the way)."""
    b = shelf()[name]
    how = b["how"]
    usual = np.median([r["loud"] for r in b["files"]])
    rows = [r for r in b["files"] if r["loud"] > usual * .12]                    # (a take that is mostly the noise of its room is left alone)
    want = np.clip(vel * (1 - .6 * soft), 0, 1)
    if how == "hit":
        near = rows
        ratio = None
    else:
        near = sorted(rows, key=lambda r: abs(np.log2(r["f"] / f)))
        best = abs(np.log2(near[0]["f"] / f))
        near = [r for r in near if abs(np.log2(r["f"] / f)) < best + .021]
        ratio = None
    near = sorted(near, key=lambda r: r["loud"])                                # quiet takes and loud takes of the same note
    i = int(np.clip(want * len(near) + rng.uniform(-.8, .8), 0, len(near) - 1))
    r = near[i]
    if how != "hit":
        ratio = f / r["f"]
    else:                                                                       # a skin has a note as well: it is tightened or let go to the nearest one the piece owns
        own = r.get("f")
        ratio = min((2 ** ((n + 12 * o - (69 + 12 * np.log2(own / 440))) / 12) for n in DRUM_NOTES for o in range(1, 7)), key=lambda q: abs(np.log2(q))) if own else 1.0
    ratio *= r["sr"] / SR * 2 ** (rng.normal(0, 1.5) / 1200)
    x = recording(b["folder"], r)
    if how == "bow":
        rel = .28 if rel is None else rel
        n = int((ln + rel) * SR)
        off = .16 * r["sr"] if slur else 0
        x = held(x[:, int(off):], n, ratio)
        y = at_pitch(x, ratio, n)
        a = attack if attack is not None else (.07 if slur else .012)
        k = max(8, int(a * SR))
        y[:, :k] *= np.sin(.5 * np.pi * np.linspace(0, 1, k)) ** (1 if slur else 1.5)
        j = min(int(rel * SR), y.shape[1])
        y[:, -j:] *= np.cos(.5 * np.pi * np.linspace(0, 1, j)) ** 1.5
    else:
        n = int(min(x.shape[1] / ratio - 4, 6.5 * ring * SR))
        y = at_pitch(x, ratio, n)
        if how == "ring" and ring < 1:                                          # the hand comes back on the string
            h = int(max(ln, .1) * SR)
            if h < y.shape[1]:
                y[:, h:] *= np.exp(-np.arange(y.shape[1] - h) / (.5 * ring * SR))
        j = min(int(.12 * SR), y.shape[1] // 2)
        y[:, -j:] *= np.cos(.5 * np.pi * np.linspace(0, 1, j)) ** 2
    if lp:
        X = np.fft.rfft(y)
        y = np.fft.irfft(X / np.sqrt(1 + (np.fft.rfftfreq(y.shape[1], 1 / SR) / lp) ** 4), y.shape[1])
        k = min(64, y.shape[1])
        y[:, :k] *= np.linspace(0, 1, k)
    y = y / max(r["loud"], usual * .3) * .06 * vel
    if wide < 1:
        m = y.mean(0)
        y = m + (y - m) * wide
    a = (pan + 1) * np.pi / 4
    return y * np.array([[np.cos(a)], [np.sin(a)]]) * 1.414


def band(x, lo, hi, soft=.35):
    n = x.shape[-1]
    m = 1 << int(np.ceil(np.log2(n)))
    f = np.fft.rfftfreq(m, 1 / SR) + 1e-6
    g = 1 / (1 + (lo / f) ** (2 / soft)) / (1 + (f / hi) ** (2 / soft))
    return np.fft.irfft(np.fft.rfft(x, m) * g, m)[..., :n]


def room(buf, seconds=2.4, wet=.25, dark=3200.0, seed=97, pre=.018):
    """A room around it. Convolution in a circle of the loop's own length, so what rings at the end is already there at the
    beginning, and the loop has no seam. The low notes stay with their players: a wall that answers them is only fog."""
    n = buf.shape[1]
    r = np.random.default_rng(seed)
    m = min(n, int(seconds * SR))
    t = np.arange(m) / SR
    out = np.zeros_like(buf)
    B = np.fft.rfft(buf) / (1 + (230 / (np.fft.rfftfreq(n, 1 / SR) + 1e-6)) ** 3)
    for ch in range(2):
        ir = np.zeros(n)
        x = r.standard_normal(m)
        low = band(x, 220, max(520, dark * .35))
        mid = band(x, dark * .35, dark)
        tail = (low * np.exp(-t * 6.9 / seconds) + mid * np.exp(-t * 6.9 / (seconds * .55))) * np.minimum(1, t / .03)
        d = int(pre * SR)
        ir[d:m] = tail[:m - d]
        ir /= np.sqrt(np.sum(ir ** 2)) + 1e-9
        for k in range(7):                                                      # the first walls
            ir[int((.011 + .0091 * k * (1 + .13 * ch) + .004 * r.random()) * SR)] += .16 * (.8 ** k) * (1 if k % 2 else -1)
        out[ch] = np.fft.irfft(.8 * B[ch] * np.fft.rfft(ir) + .2 * B[1 - ch] * np.fft.rfft(ir), n)
    return buf * (1 - wet * .35) + out * wet


if __name__ == "__main__":
    out = index()
    for name, b in out.items():
        if b["how"] == "hit":
            print(f"{name:10} {len(b['files']):3} takes")
            continue
        m = sorted(69 + 12 * np.log2(r["f"] / 440) for r in b["files"])
        off = [abs(v - round(v)) * 100 for v in m]
        print(f"{name:10} {len(m):3} takes, midi {m[0]:.1f} … {m[-1]:.1f}, widest gap {max([b - a for a, b in zip(m, m[1:])] or [0]):.1f}, off by {np.median(off):.0f} cents (most {max(off):.0f}), {min(r['seconds'] for r in b['files'])} s at the shortest")
