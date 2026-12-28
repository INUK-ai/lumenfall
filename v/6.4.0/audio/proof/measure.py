"""LUMENFALL — what can be said of the music without ears (v6.4). `python audio/proof/measure.py DIR`: the scores by the rules of
a tune, then every rendered loop. It cannot say whether a piece is good; only that nothing in it is broken."""
import os, sys, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scores import PIECES, chords_of, lead_of
from library import midi

WHITE = {0, 2, 4, 5, 7, 9, 11}


def tune(key, which="lead"):
    p, bad = PIECES[key], []
    ch, rows = chords_of(p), lead_of(p, which)
    pcs = lambda c: {midi(n) % 12 for n in c["pad"] + [c["bass"], c["fifth"]]}
    if key != "dawn" and not all(midi(n) % 12 in WHITE for c in ch for n in c["pad"] + [c["bass"], c["fifth"]]) or not all(midi(r[2]) % 12 in WHITE for r in rows):
        bad.append("a black key")
    gap = [(b[0] - a[0]) * p["beats"] + b[1] - a[1] - a[3] for a, b in zip(rows, rows[1:])]      # after two beats of rest a new phrase may begin anywhere
    m = [midi(r[2]) for r in rows]
    if max(m) - min(m) > 17:
        bad.append(f"range {max(m) - min(m)}")
    motif = sum(1 for a, b, c in zip(rows, rows[1:], rows[2:]) if a[3] == 3 * b[3] and c[3] == 2 * b[3] and 0 < midi(a[2]) - midi(b[2]) < 3 and 0 < midi(b[2]) - midi(c[2]) < 3 and a[0] == c[0])
    steps = [b - a for a, b in zip(m, m[1:])]
    for i, d in enumerate(steps):
        if gap[i] >= 2:
            continue
        if abs(d) > 7:
            bad.append(f"leap {d} at bar {rows[i + 1][0] + 1}")
        if abs(d) > 4 and i + 1 < len(steps) and steps[i + 1] * d > 0 and abs(steps[i + 1]) > 2:
            bad.append(f"leap {d} goes on by {steps[i + 1]} at bar {rows[i + 1][0] + 1}")
    clash = [(r[0] + 1, r[2]) for r in rows if r[1] == 0 and r[3] > .5 and midi(r[2]) % 12 not in pcs(ch[r[0]])]
    for i, (a, b) in enumerate(zip(rows, rows[1:])):                             # parallels with the bass at the head of two bars running
        if a[1] == 0 and b[1] == 0 and b[0] == a[0] + 1:
            x, y = (midi(a[2]) - midi(ch[a[0]]["bass"])) % 12, (midi(b[2]) - midi(ch[b[0]]["bass"])) % 12
            if x == y and x in (0, 7) and midi(ch[a[0]]["bass"]) != midi(ch[b[0]]["bass"]) and (midi(b[2]) - midi(a[2])) * (midi(ch[b[0]]["bass"]) - midi(ch[a[0]]["bass"])) > 0:
                bad.append(f"parallel at bar {b[0] + 1}")
    sung = sum(r[3] for r in rows) / (len(ch) * p["beats"])
    return dict(range=max(m) - min(m), low=rows[m.index(min(m))][2], high=rows[m.index(max(m))][2], motif=motif, stepwise=round(sum(abs(d) <= 2 for d in steps) / len(steps), 2), sung=round(sung, 2), offchord=clash, bad=bad)


def load(path):
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2).T / 32767, w.getframerate()


def sound(path):
    x, sr = load(path)
    m = x.mean(0)
    X = np.abs(np.fft.rfft(m, 1 << 21)) ** 2
    f = np.fft.rfftfreq(1 << 21, 1 / sr)
    share = lambda a, b: X[(f >= a) & (f < b)].sum() / X.sum()
    mm = np.round(69 + 12 * np.log2(np.maximum(f, 20) / 440)).astype(int) % 12
    use = (f > 60) & (f < 2100)
    env = np.sqrt(np.convolve(m ** 2, np.ones(4410) / 4410, "same")[::2205])
    h = len(m) // 2
    A = np.sqrt(X * f ** 0)
    db = lambda v: 20 * np.log10(np.sqrt(np.mean(v ** 2)) + 1e-9)
    return dict(sec=round(len(m) / sr, 2), seam=round(float(np.abs(x[:, 0] - x[:, -1]).max()), 4), step=round(float(np.abs(np.diff(x)).max()), 3), peak=round(float(np.abs(x).max()), 2), crest=round(float(np.abs(x).max() / x.std()), 1),
                white=round(X[use & np.isin(mm, list(WHITE))].sum() / X[use].sum(), 3), sub=round(share(0, 55), 3), presence=round(share(1800, 4500), 4), centre=int((A * f)[f < 9000].sum() / A[f < 9000].sum()), corr=round(float(np.corrcoef(x)[0, 1]), 2),
                quiet=round(float(np.mean(env < env.max() * .16)), 2), halves=round(db(m[h:]) - db(m[:h]), 1))


def line(path):
    return f"{os.path.basename(path)[:-4]:12} " + " ".join(f"{a}={b}" for a, b in sound(path).items())


if __name__ == "__main__":
    from concurrent.futures import ProcessPoolExecutor
    for k in PIECES:
        for w in ("lead", "lead2"):
            if w in PIECES[k]:
                print(k, w, tune(k, w))
    if len(sys.argv) > 1:
        with ProcessPoolExecutor(6) as ex:
            print(*ex.map(line, [os.path.join(sys.argv[1], f) for f in sorted(os.listdir(sys.argv[1])) if f.endswith(".wav")]), sep="\n")
