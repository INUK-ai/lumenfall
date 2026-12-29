"""
LUMENFALL — the keeper's own sounds (v6.4), from things that were recorded: cloth, boots, a match, feathers, stones, a bell.
  python audio/proof/foley.py            writes audio/sfx/*.m4a and the `sfx` and `notes` parts of audio/manifest.json
All of it is CC0: packs by rubberduck, Vehicle and artisticdude on OpenGameArt (`SOURCES`), and the instruments of library.py.
A sound that is heard a thousand times is recorded more than once: `takes` of it take turns.

A recipe is a list of layers: file, at s, level, speed, low-pass Hz, high-pass Hz, seconds kept, hold s; `to` is the speed it
ends with (a blade that slows, a leap that rises), `arc` where in it the air is loudest (0-1), `cue` where its tape starts.
"""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import library as V

SR, HERE = V.SR, os.path.dirname(os.path.abspath(__file__))
AUDIO = os.path.dirname(HERE)
SOURCES = {
    "tiny": ("tinysized/sfx-cc0/", ".wav", "https://opengameart.org/content/fantasy-sound-effects-tinysized-sfx"),
    "rpg": ("rpg_sound_pack/RPG Sound Pack/", ".wav", "https://opengameart.org/content/rpg-sound-pack"),
    "one": ("100-CC0-SFX_0/", ".ogg", "https://opengameart.org/content/100-cc0-sfx"),
    "two": ("sfx_100_v2/sfx100v2_", ".ogg", "https://opengameart.org/content/100-cc0-sfx-2"),
    "wood": ("100-CC0-wood-metal-SFX/", ".ogg", "https://opengameart.org/content/100-cc0-metal-and-wood-sfx"),
}
TAPE = {}


def tape(name):
    if name not in TAPE:
        pack, f = name.split(":")
        folder, ext, _ = SOURCES[pack]
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", os.path.join(V.LIB, "oga", folder + f + ext), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, "<f4").astype(np.float64)
        first = int(np.argmax(np.abs(x) > np.abs(x).max() * .04))
        TAPE[name] = x[max(0, first - 44):] / np.abs(x).max()
    return TAPE[name]


def shape(x, lp=None, hp=None):
    X = np.fft.rfft(x, 2 * len(x))
    f = np.fft.rfftfreq(2 * len(x), 1 / SR)
    if lp:
        X = X / np.sqrt(1 + (f / lp) ** 4)
    if hp:
        X = X / np.sqrt(1 + (hp / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X)[:len(x)]


def layer(name, at=0, level=1, speed=1, lp=None, hp=None, keep=None, hold=None, swell=0, to=None, arc=None, cue=0):
    assert speed == 1 or name[:5] not in ("note:", "hit:b", "hit:f"), name      # an instrument plays the note it is asked for
    if name.startswith("note:"):                                                # note:vibes:A4 — one note of an instrument
        _, inst, n = name.split(":")
        x = V.play(inst, V.freq(n), keep or 1, .8, np.random.default_rng(len(n) + ord(n[0])), soft=.5).mean(0)
        x = x / np.abs(x).max()
    elif name.startswith("hit:"):
        _, inst, k = name.split(":")
        x = V.play(inst, None, 1, float(k), np.random.default_rng(5)).mean(0)
        x = x / np.abs(x).max()
    else:
        x = tape(name)[int(cue * SR):]
        if to is None:
            x = V.at_pitch(np.stack([x, x]), speed, int(len(x) / speed))[0]
        else:
            at_ = np.cumsum(np.linspace(speed, to, int((keep or .3) * SR)))
            x = np.interp(at_, np.arange(len(x)), x, right=0)
    x = shape(x, lp, hp)
    n = len(x) if keep is None else min(len(x), int(keep * SR))
    x = x[:n] / (np.abs(x[:n]).max() + 1e-9)
    x[:44] *= np.linspace(0, 1, 44)
    if arc is not None:                                                         # it comes, it passes, it is gone
        t = np.linspace(0, 1, n)
        x *= np.where(t < arc, t / arc, (1 - t) / (1 - arc)) ** 1.6
        hold = keep
    if swell:
        k = min(n, int(swell * SR))
        x[:k] *= np.linspace(0, 1, k) ** 1.5
    h = int((hold if hold is not None else n / SR * .35) * SR)
    if h < n:                                                                   # it is let go, not cut
        x[h:] *= np.cos(.5 * np.pi * np.linspace(0, 1, n - h)) ** 2
    return int(at * SR), x * level


def cook(layers):
    rows = [layer(*a[:1], **a[1]) if isinstance(a[1], dict) else layer(*a) for a in layers]
    y = np.zeros(max(i + len(x) for i, x in rows))
    for i, x in rows:
        y[i:i + len(x)] += x
    k = int(.004 * SR)
    y[-k:] *= np.linspace(1, 0, k)
    y = shape(y, None, 45)
    y = y / np.abs(y).max() * .60
    first = int(np.argmax(np.abs(y) > .011))                                    # (v6.8) a swell that is not heard yet is only a delay
    return y[first - 88:] if first > .010 * SR else y


L = lambda name, at=0, level=1, speed=1, **kw: (name, {"at": at, "level": level, "speed": speed, **kw})
# id: (peak at the output of the game, is it in the key, [the takes])
SOUNDS = {
    # a boot on worn stone, a little grit after it; wet stone; earth
    "foot": (.0112, False, [[L("tiny:boots-leather-step-01", 0, 1, s, lp=800, keep=.11), L("wood:wood_hit_09", 0, .55, 1.05 * s, lp=240, keep=.09), L(g, .014, .20, .85 + .1 * i, lp=2400, hp=400, keep=.09)] for i, (s, g) in enumerate([(.96, "two:footstep_01"), (1.08, "two:footstep_02"), (.88, "two:footstep_01"), (1.02, "two:footstep_02")])]),
    "foot-wet": (.0112, False, [[L("tiny:boots-leather-step-01", 0, .9, s, lp=700, keep=.11), L(g, 0, .34, .9, lp=1900, hp=250, keep=.17)] for s, g in [(1.0, "two:footstep_wet_01"), (1.1, "two:footstep_wet_02"), (.94, "two:footstep_wet_03")]]),
    "foot-earth": (.0112, False, [[L("tiny:boots-leather-step-01", 0, 1, s, lp=480, keep=.12), L("tiny:soil-steps-01", .004, .42, t, lp=2100, hp=200, keep=.15, cue=c)] for s, t, c in [(.86, .9, .60), (.95, 1.05, .60), (.8, .8, .62)]]),
    # (v6.5) the sole drags as the keeper stops or turns: grit under leather, and no beat in it
    "scuff": (.0100, False, [[L("tiny:soil-steps-01", 0, 1, t, lp=2600, hp=350, keep=.15, arc=.25, cue=c), L("two:stones_02", .01, .34, s, lp=2300, hp=500, keep=.13, arc=.3), L("tiny:boots-leather-step-01", 0, .3, .8, lp=420, keep=.09)] for t, s, c in [(1.25, .9, .60), (1.4, 1.0, .62), (1.12, .84, .60)]]),
    # (v6.5) the point of the blade on stone: a thin edge that skips off, and the stone's own dull knock
    "blade-stone": (.021, False, [[L("tiny:metal-hammer-hit-01", 0, .55, s, lp=6000, hp=1500, keep=.12, hold=.012), L("wood:wood_hit_08", 0, .8, 1.25, lp=900, keep=.07), L("two:stones_02", .008, .30, 1.1, lp=3000, hp=500, keep=.10, arc=.15)] for s in (1.15, 1.28)]),
    "step": (.02, False, [[L("wood:wood_hit_05", 0, 1, 1.5, lp=2600, keep=.06)]]),
    # the mantle takes the air as the keeper leaves the ground; it settles when they are back
    "jump": (.026, False, [[L(c, 0, 1, s, lp=2400, hp=160, keep=.22, swell=.035), L("two:air_01", 0, .30, .55, to=1.0, lp=2600, hp=300, keep=.24, arc=.4, cue=.2), L("tiny:boots-leather-jump-01", 0, .26, 1.1, lp=500, keep=.09)] for c, s in [("rpg:inventory/cloth", 1.25), ("tiny:cloth-pouch-shake-02", 1.05), ("rpg:inventory/cloth", 1.42)]]),
    "double": (.034, True, [[L("two:air_01", 0, .62, .5, to=1.25, lp=3000, hp=260, keep=.30, arc=.38, cue=c), L("tiny:cloth-pouch-shake-01", .01, .8, s, lp=2300, hp=180, keep=.24, swell=.04), L("note:harp:D4", .015, .30, lp=1500, keep=.40, hold=.06)] for c, s in [(.2, 1.15), (.5, 1.35)]]),
    "land": (.034, False, [[L("tiny:boots-leather-step-01", 0, 1, s, lp=420, keep=.13), L("wood:wood_hit_09", 0, .5, .9, lp=260, keep=.12), L(c, .02, .30, 1.2, lp=1800, keep=.16)] for s, c in [(.8, "rpg:inventory/cloth-heavy"), (.72, "rpg:inventory/cloth"), (.88, "tiny:cloth-pouch-shake-02")]]),
    "dash": (.038, False, [[L("two:air_01", 0, .8, 1.15, to=.5, lp=2300, hp=180, keep=.34, arc=.22, cue=c), L("rpg:inventory/cloth-heavy", 0, .9, s, lp=1700, hp=120, keep=.24), L("tiny:cloth-pouch-shake-02", .06, .30, 1.3, lp=2600, hp=500, keep=.2)] for c, s in [(.1, 1.25), (.4, 1.42), (.7, 1.12)]]),
    # a thin blade. Down: it falls in pitch and ends heavy; up: it climbs and rings; a thrust is short and all steel; in the air, round
    "swing": (.042, False, [[L("two:air_01", 0, .75, 1.05, to=.42, lp=2600, hp=200, keep=.20, arc=.3, cue=.1 + .3 * i), L("rpg:battle/" + a, .02, .9, s, lp=1200, keep=.16), L("tiny:seax-unsheathe-01", 0, .16, 1.5, to=1.2, lp=6000, hp=1800, keep=.15)] for i, (a, s) in enumerate([("swing", .95), ("swing2", .85), ("swing3", .8)])]),
    "swing-rise": (.040, False, [[L("two:air_01", 0, .85, .55, to=1.45, lp=4200, hp=350, keep=.21, arc=.62, cue=c), L("rpg:battle/" + a, 0, .5, 1.1, lp=1500, keep=.12), L("tiny:seax-unsheathe-02", .03, .24, 1.3, to=1.8, lp=7000, hp=2200, keep=.18, arc=.6)] for a, c in [("swing2", .15), ("swing3", .5)]]),
    "swing-thrust": (.040, False, [[L("tiny:knife-unsheathe-02", 0, .42, s, lp=6500, hp=1500, keep=.13, cue=.05), L("two:air_01", 0, .6, 1.5, to=.9, lp=3600, hp=600, keep=.11, arc=.2, cue=.3), L("rpg:battle/swing3", 0, .8, 1.3, lp=1600, keep=.09)] for s in (1.15, 1.3)]),
    "swing-air": (.042, False, [[L("two:air_01", 0, .8, .45, to=.95, lp=2400, hp=160, keep=.17, arc=.5, cue=c), L("two:air_01", .11, .7, .95, to=.45, lp=2000, hp=160, keep=.20, arc=.35, cue=c + .3), L("rpg:inventory/cloth", .02, .35, 1.3, lp=2400, hp=250, keep=.2)] for c in (.1, .45)]),
    # it meets something: a dull body, a dry edge, a grain of what it was made of
    "hit": (.058, False, [[L("wood:wood_hit_09", 0, .8, .95, lp=380, keep=.13), L("tiny:apple-cut-0" + k, 0, .55, .9, lp=3800, hp=350, keep=.14), L("tiny:quiver-leather-squeeze-01", 0, .28, 1.4, lp=2600, hp=400, keep=.10), L(e, 0, .36, s, lp=4200, hp=600, keep=.10), L("tiny:seax-unsheathe-01", 0, .10, 1.7, lp=7000, hp=2500, keep=.12)] for e, s, k in [("wood:wood_hit_01", 1.0, "1"), ("wood:wood_hit_06", .95, "2"), ("wood:wood_cracking_03", .8, "3"), ("wood:wood_hit_03", 1.1, "1")]]),
    "clink": (.052, False, [[L("tiny:sword-clash-0" + k, 0, .8, s, lp=5200, hp=350, keep=.42, hold=.06), L("tiny:metal-hammer-hit-01", 0, .5, .72, lp=3600, hp=300, keep=.30, hold=.05), L("wood:wood_hit_09", 0, .4, 1.1, lp=420, keep=.10)] for s, k in [(.72, "1"), (.78, "4"), (.68, "2")]]),
    "hurt": (.060, False, [[L("one:slam_02", 0, .9, s, lp=700, keep=.24), L("tiny:cover-paper-tear-01", 0, .34, .8, lp=2600, hp=350, keep=.18, cue=.3), L("rpg:inventory/cloth-heavy", 0, .4, .9, lp=1500, keep=.24), L("note:cellotrem:E3", 0, .46, lp=1900, keep=.42, hold=.08), L("note:cellotrem:F3", 0, .40, lp=1900, keep=.42, hold=.08)] for s in (.95, .84)]),
    # the wick: a match drawn, the flame taking, and two strings that agree
    "kindle": (.055, True, [[L("tiny:match-light-01", 0, 1, .85, lp=5200, hp=300, keep=.62, hold=.16), L("two:air_01", .05, .50, .32, to=.6, lp=1500, hp=110, keep=.60, arc=.25, cue=.2), L("note:harp:G4", .08, .42, keep=.78, hold=.2), L("note:harp:D5", .16, .36, keep=.68, hold=.2)]]),
    # wings that are only cloth and dust: four soft beats of a heavy cloth, and a low string far under them
    "gloom": (.044, False, [[L("rpg:inventory/cloth", k * .088, .95 - k * .15, s + .05 * (k % 2), lp=1100, hp=110, keep=.12, arc=.35) for k in range(4)] + [L("two:air_01", k * .088, .20 - k * .03, .5, to=.35, lp=1500, hp=200, keep=.13, arc=.4, cue=.2 * k) for k in range(4)] + [L("note:cellotrem:" + n, 0, .28, lp=900, keep=.42, hold=.12)] for n, s in (("E4", .82), ("D4", .74))]),
    "bell": (.105, True, [[L("note:tubular:C5", 0, .55, lp=2600, keep=3.1, hold=.6), L("note:tubular:G4", 0, 1, lp=2400, keep=3.1, hold=.5), L("note:pedal:G2", .03, .30, lp=500, keep=2.6, hold=.4, swell=.08), L("hit:brake:.3", 0, .10, lp=1800, keep=.12)]]),
    "stomp": (.080, False, [[L("hit:bigdrum:.6", 0, .75, lp=180, keep=.45, hold=.07), L("one:slam_03", 0, .8, .62, lp=800, keep=.5, hold=.12), L("two:stones_0" + g, .01, .34, .6, lp=2200, keep=.42), L("two:stones_03", .13, .14, .7, lp=2600, hp=300, keep=.36)] for g in "12"]),
    "stomp-draw": (.026, False, [[L("rpg:inventory/cloth-heavy", 0, 1, 1.3, lp=2400, hp=200, keep=.09, swell=.05)]]),
    "slab": (.066, False, [[L("one:slam_03", 0, 1, .55, lp=520, keep=.55, hold=.14), L("wood:wood_slam_04", 0, .55, .6, lp=300, keep=.40), L("two:stones_01", 0, .75, .45, lp=2400, keep=.50, hold=.12), L("two:stones_02", .08, .55, .52, lp=2200, keep=.45), L("two:stones_03", .19, .42, .6, lp=2400, keep=.45), L("two:stones_01", .29, .24, .75, lp=2600, hp=200, keep=.35)]]),
    "slab-stir": (.032, False, [[L("two:stones_02", 0, 1, .55, lp=1500, keep=.11), L("wood:wood_hit_08", 0, .5, .7, lp=300, keep=.11)]]),
    # (v6.8) the lantern set down and called back: brass on stone, the ring of its handle, and the air it comes through
    "lamp-lay": (.030, True, [[L("wood:metal_hit_01", 0, .5, .8, lp=2200, keep=.14, hold=.03), L("wood:wood_hit_09", 0, .5, 1.1, lp=500, keep=.09), L("tiny:handcuffs-metal-lock-01", .02, .20, .9, lp=3600, hp=700, keep=.10), L("note:harp:A4", .02, .5, lp=2200, keep=.55, hold=.10)]]),
    "lamp-land": (.022, False, [[L("wood:metal_hit_02", 0, .6, .75, lp=1800, keep=.14, hold=.03), L("wood:wood_hit_09", 0, .7, .95, lp=420, keep=.10)]]),
    "lamp-call": (.032, True, [[L("two:air_01", 0, .9, .5, to=1.5, lp=3400, hp=300, keep=.30, arc=.6, cue=.2), L("note:vibes:E5", 0, .40, lp=3000, keep=.50, hold=.08), L("note:harp:E4", 0, .3, lp=1800, keep=.4, hold=.08)]]),
    "lamp-home": (.030, True, [[L("tiny:handcuffs-metal-lock-02", 0, .30, .9, lp=3200, hp=500, keep=.09), L("rpg:inventory/cloth", 0, .5, 1.2, lp=1800, hp=160, keep=.14), L("note:harp:A4", .01, .5, lp=2200, keep=.55, hold=.10), L("note:harp:E5", .06, .34, lp=2600, keep=.5, hold=.10)]]),
    # roots: dry wood that bends, a hundred small joints; going back they only rustle
    "roots-grow": (.022, False, [[L(q, 0, .45, s, lp=950, hp=120, keep=.34, swell=.05), L("tiny:quiver-leather-squeeze-01", .02, .9, .7, lp=950, keep=.30), L("tiny:wood-twigs-break-0" + k, .06, .4, .8, lp=2600, hp=300, keep=.22)] for q, s, k in [("wood:wood_squeak_01", .55, "1"), ("wood:wood_squeak_02", .5, "2")]]),
    "roots-shrink": (.021, False, [[L("rpg:inventory/cloth", 0, .8, s, lp=1700, hp=200, keep=.18, arc=.3), L("tiny:wood-twigs-break-0" + k, 0, .5, 1.3, lp=3000, hp=500, keep=.14)] for s, k in [(1.4, "2"), (1.25, "1")]]),
    # one who walks on stilts turns to stone, and thinks better of it
    "walker-stone": (.034, False, [[L("two:stones_02", 0, .9, .7, lp=1700, keep=.20), L("wood:wood_hit_08", 0, .8, .62, lp=520, keep=.16), L("two:stones_01", .03, .4, .8, lp=2300, keep=.22)]]),
    "walker-wakes": (.024, False, [[L("two:stones_03", 0, .7, .85, lp=2000, hp=160, keep=.26), L("wood:wood_squeak_01", .06, .5, .8, lp=1500, keep=.22)]]),
    # the nest bird: two short whistles, a flutter
    "bird-sees": (.026, True, [[L("note:soprec:E5", 0, .7, lp=3000, keep=.09, hold=.05), L("note:soprec:A5", .11, .9, lp=3000, keep=.13, hold=.06)]]),
    "bird-takes": (.030, True, [[L("rpg:inventory/cloth", k * .062, .9 - k * .12, 1.5 + .06 * (k % 2), lp=2600, hp=300, keep=.08, arc=.35) for k in range(5)] + [L("note:soprec:A5", .02, .45, lp=3000, keep=.12, hold=.05)]]),
    "bird-loses": (.026, True, [[L("note:soprec:A5", 0, .8, lp=3000, keep=.08, hold=.04), L("note:soprec:E5", .10, .8, lp=3000, keep=.10, hold=.05), L("note:soprec:D5", .21, .7, lp=3000, keep=.16, hold=.06), L("rpg:inventory/cloth", .02, .5, 1.5, lp=2600, hp=300, keep=.10, arc=.35)]]),
    "bird-nests": (.022, True, [[L("tiny:wood-twigs-break-02", 0, .5, 1.2, lp=2600, hp=300, keep=.14), L("note:soprec:D5", .06, .5, lp=2800, keep=.10, hold=.05), L("note:soprec:E5", .20, .5, lp=2800, keep=.18, hold=.07)]]),
    # the mother: a low wooden pipe for a voice, heavy feathers, old twigs
    "mother-coo": (.036, True, [[L("note:bassrec:B3", 0, .8, lp=1400, keep=.26, hold=.14, swell=.05), L("note:bassrec:G3", .30, .9, lp=1300, keep=.50, hold=.26, swell=.05)]]),
    "mother-take": (.044, True, [[L("rpg:inventory/cloth-heavy", 0, .9, .8, lp=1500, hp=90, keep=.26, arc=.3), L("rpg:inventory/cloth-heavy", .20, .7, .72, lp=1300, hp=90, keep=.28, arc=.3), L("wood:metal_hit_01", .02, .3, 1.1, lp=2600, hp=400, keep=.18, hold=.04), L("note:bassrec:B3", .04, .4, lp=1400, keep=.24, hold=.12)]]),
    "mother-sit": (.036, True, [[L("rpg:inventory/cloth-heavy", 0, .8, .65, lp=1100, keep=.34, arc=.25), L("tiny:wood-twigs-break-01", .05, .4, .75, lp=1900, keep=.26), L("note:bassrec:E3", .22, .55, lp=1100, keep=.55, hold=.28, swell=.08)]]),
    "mother-start": (.050, True, [[L("note:altorec:F5", 0, .6, lp=4200, keep=.16, hold=.07), L("note:altorec:E5", .05, .6, lp=4200, keep=.24, hold=.09), L("rpg:inventory/cloth-heavy", 0, 1, 1.1, lp=2000, hp=120, keep=.20, arc=.3), L("tiny:wood-twigs-break-02", .02, .5, .9, lp=3000, hp=300, keep=.2)]]),
    "mother-draw": (.046, True, [[L("two:air_01", 0, .8, .32, to=.8, lp=1500, hp=110, keep=.62, arc=.75, cue=.1), L("rpg:inventory/cloth-heavy", .04, .6, .7, lp=1200, keep=.40, swell=.16), L("note:cellotrem:F3", 0, .5, lp=1500, keep=.62, hold=.42, swell=.3), L("note:cellotrem:E3", 0, .4, lp=1500, keep=.62, hold=.42, swell=.3)]]),
    "mother-dive": (.056, False, [[L("two:air_01", 0, 1, 1.0, to=.35, lp=2300, hp=120, keep=.52, arc=.35, cue=.2), L("rpg:inventory/cloth-heavy", 0, .8, .9, lp=1500, hp=80, keep=.40, arc=.3)]]),
    "mother-shake": (.044, False, [[L("rpg:inventory/cloth-heavy", k * .075, .95 - .1 * (k % 2), 1.0 + .08 * (k % 3), lp=1700, hp=120, keep=.10, arc=.4) for k in range(7)] + [L("tiny:arrow-feathers-01", .1, .6, .8, lp=3200, hp=500, keep=.40)]]),
    "mother-wakes": (.070, True, [[L("wood:wood_cracking_01", 0, .8, .7, lp=1900, keep=.50, hold=.2), L("rpg:inventory/cloth-heavy", .06, .9, .6, lp=1100, keep=.50, arc=.3), L("note:cellotrem:E3", 0, .6, lp=1500, keep=1.1, hold=.4, swell=.1), L("note:cellotrem:F3", .04, .5, lp=1500, keep=1.0, hold=.36, swell=.1), L("note:bassrec:B3", .20, .6, lp=1500, keep=.7, hold=.36, swell=.06)]]),
    "mother-tear": (.064, False, [[L("wood:wood_breaking_01", 0, 1, .8, lp=2600, keep=.45, hold=.14), L("tiny:wood-twigs-break-01", .05, .7, .7, lp=2800, keep=.3), L("rpg:inventory/cloth-heavy", .02, .7, .8, lp=1500, keep=.3, arc=.3), L("wood:wood_falling_01", .22, .35, .9, lp=2000, keep=.4)]]),
    "mother-bound": (.070, True, [[L("wood:wood_squeak_01", 0, .7, .42, lp=1200, keep=.60, swell=.1), L("tiny:quiver-leather-squeeze-02", .05, .8, .55, lp=1300, keep=.55), L("wood:wood_hit_09", .34, .9, .7, lp=300, keep=.3), L("note:tubular:E4", .36, .45, lp=1900, keep=1.5, hold=.3), L("note:harp:B3", .36, .5, lp=1800, keep=1.1, hold=.25), L("note:bassrec:E3", .52, .5, lp=1000, keep=.75, hold=.4, swell=.1)]]),
    "mother-soft": (.026, False, [[L("rpg:inventory/cloth-heavy", 0, 1, 1.0, lp=1300, keep=.16), L("tiny:arrow-feathers-01", .02, .4, 1.1, lp=3000, hp=500, keep=.2)]]),
    "mother-feather": (.022, False, [[L("tiny:arrow-feathers-01", 0, .6, 1.3, lp=3600, hp=500, keep=.12), L("wood:wood_hit_08", 0, .8, 1.5, lp=1200, keep=.06)]]),
    # (v6.9) a lamp that looks for a fire: glass that is rubbed, a joint of old iron; it grows hot; it burns
    "beam-sees": (.024, True, [[L("note:wine:E5", 0, .8, lp=3400, hp=450, keep=.24, hold=.08, swell=.01), L("note:wine:G5", .08, .9, lp=3400, hp=450, keep=.28, hold=.10, swell=.01), L("wood:metal_hit_01", 0, .30, 1.3, lp=2600, hp=500, keep=.08)]]),
    "beam-loses": (.023, True, [[L("note:wine:G5", 0, .7, lp=3000, hp=450, keep=.18, hold=.06, swell=.01), L("note:wine:D5", .07, .8, lp=2600, hp=450, keep=.26, hold=.08, swell=.01)]]),
    "beam-heat": (.038, True, [[L("two:air_01", 0, .8, .9, to=1.6, lp=4200, hp=1500, keep=.18, arc=.7, cue=.2), L("note:wine:E5", 0, .7, lp=3400, hp=450, keep=.20, hold=.08, swell=.02), L("note:wine:C6", .03, .4, lp=4200, hp=450, keep=.17, hold=.07, swell=.02)]]),
    "beam-burns": (.032, False, [[L("tiny:match-light-01", 0, 1, 1.25, lp=7000, hp=2000, keep=.20, hold=.08), L("two:air_01", 0, .4, 1.1, to=.5, lp=2400, hp=300, keep=.16, arc=.2, cue=.3)]]),
    # the great one: iron and timber that have not moved for years; the light draws itself together, bursts, and is spent
    "hollow-wakes": (.060, True, [[L("wood:wood_squeak_01", 0, .8, .42, lp=700, keep=.70, swell=.08), L("tiny:handcuffs-metal-lock-01", .10, .22, .6, lp=2600, hp=300, keep=.16), L("wood:wood_slam_04", .12, .6, .6, lp=320, keep=.40), L("note:tubular:C4", .14, .7, lp=1700, keep=1.3, hold=.3), L("note:pedal:C2", .10, .6, lp=420, keep=1.0, hold=.5, swell=.12)]]),
    "hollow-winds": (.054, True, [[L("two:air_01", 0, 1, .45, to=1.75, lp=3600, hp=700, keep=1.02, arc=.92, cue=.1), L("note:wine:C5", 0, .5, lp=2600, keep=1.0, hold=.8, swell=.3), L("note:wine:G5", .30, .6, lp=3200, keep=.72, hold=.6, swell=.3), L("note:vibesbow:C5", 0, .4, lp=2600, keep=1.0, hold=.8, swell=.4)]]),
    "hollow-flares": (.070, True, [[L("one:slam_03", 0, .9, .8, lp=900, keep=.30, hold=.06), L("tiny:match-light-01", 0, .8, .7, lp=5200, hp=700, keep=.42, hold=.14), L("two:air_01", 0, .8, 1.3, to=.4, lp=2600, hp=150, keep=.46, arc=.12, cue=.2), L("note:tubular:G4", 0, .5, lp=2200, keep=.8, hold=.14), L("note:tubular:C5", 0, .4, lp=2400, keep=.8, hold=.14)]]),
    "hollow-rests": (.025, False, [[L("two:air_01", 0, 1, .5, to=.22, lp=900, hp=90, keep=.40, arc=.2, cue=.3), L("wood:wood_squeak_02", .05, .3, .5, lp=600, keep=.28, swell=.05)]]),
    "hollow-cut": (.066, False, [[L("tiny:sword-clash-02", 0, .6, .8, lp=4200, hp=400, keep=.26, hold=.04), L("tiny:quiver-leather-squeeze-01", 0, .5, 1.5, lp=3000, hp=400, keep=.10), L("wood:wood_breaking_01", .03, .7, .8, lp=2400, keep=.34, hold=.08), L("hit:bigdrum:.8", .42, 1, lp=260, keep=.55, hold=.10), L("one:slam_03", .42, .7, .6, lp=700, keep=.40, hold=.08), L("wood:metal_hit_02", .43, .4, .55, lp=1500, keep=.40)]]),
    "hollow-warm": (.056, True, [[L("tiny:match-light-01", 0, .5, .8, lp=4200, hp=300, keep=.50, hold=.12), L("note:harp:C4", .10, .7, lp=2200, keep=1.2, hold=.3), L("note:harp:G4", .34, .7, lp=2400, keep=1.2, hold=.3), L("note:harp:D5", .60, .6, lp=2600, keep=1.2, hold=.3), L("note:harp:E5", .90, .7, lp=2800, keep=1.4, hold=.4), L("note:tubular:C4", .90, .6, lp=1700, keep=1.7, hold=.4), L("note:tubular:G4", .92, .4, lp=1900, keep=1.6, hold=.4)]]),
    # an ember that stays behind, and goes out
    "ember-stays": (.024, True, [[L("tiny:match-light-01", 0, .7, 1.1, lp=4600, hp=500, keep=.24, hold=.06), L("note:harp:G4", .03, .6, lp=2200, keep=.5, hold=.10)]]),
    "ember-fades": (.022, False, [[L("two:air_01", 0, .8, .7, to=.3, lp=1700, hp=200, keep=.26, arc=.2, cue=.2), L("tiny:wood-twigs-break-02", .02, .2, 1.4, lp=2600, hp=500, keep=.08)]]),
    "deny": (.038, False, [[L("wood:wood_hit_08", 0, 1, .8, lp=900, keep=.12), L("wood:wood_hit_08", .11, .8, .62, lp=700, keep=.17)]]),
}
# single notes that the game itself plays in tune: every cue that was a sine (struck glass bars) or a triangle (a harp)
NOTES = {"bar": ("vibes", ["D4", "A4", "E5", "C6"]), "string": ("harp", ["D3", "A3", "E4", "C5"])}


def encode(name, x, rate="64k"):
    out = os.path.join(AUDIO, "sfx", name + ".m4a")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", "-c:a", "aac", "-b:a", rate, "-movflags", "+faststart", out], input=(np.clip(x, -1, 1) * 32767).astype("<i2").tobytes(), check=True)
    return "sfx/" + name + ".m4a", os.path.getsize(out)


if __name__ == "__main__":
    for f in os.listdir(os.path.join(AUDIO, "sfx")):
        if f.endswith(".m4a"):
            os.remove(os.path.join(AUDIO, "sfx", f))
    man = json.load(open(os.path.join(AUDIO, "manifest.json"), encoding="utf8"))
    man["sfx"], man["notes"], total = {}, {}, 0
    for id_, (peak, fixed, takes) in SOUNDS.items():
        files = []
        for i, t in enumerate(takes):
            x = cook(t)
            f, n = encode(id_ + ("-" + str(i + 1) if len(takes) > 1 else ""), x)
            files.append(f)
            total += n
        man["sfx"][id_] = {"files": files, "gain": round(peak / (.60 * .26), 3), "fixed": fixed}
        print(f"{id_:13} {len(takes)} × {len(x) / SR:.2f} s")
    for kind, (inst, names) in NOTES.items():
        man["notes"][kind] = []
        for n in names:
            y = V.play(inst, V.freq("A3" if n == "D3" else n), 2, .7, np.random.default_rng(3), soft=.4)
            if n == "D3":                                                       # the harp's own D3 speaks almost only an octave up: this is its A3, slower
                y = V.at_pitch(y, V.freq("D3") / V.freq("A3"), int(y.shape[1] * 1.45))
            x = y.mean(0)[:int(2.6 * SR)]
            x = shape(x, 5200, 90)
            x[-SR // 2:] *= np.cos(.5 * np.pi * np.linspace(0, 1, SR // 2)) ** 2
            x[:88] *= np.linspace(0, 1, 88)
            x *= .30 / np.sqrt(np.mean(x[:int(.15 * SR)] ** 2))                 # as loud as a sine of .42 in its first moment
            f, b = encode("note-" + kind + "-" + n, x * min(1, .9 / np.abs(x).max()), "72k")
            man["notes"][kind].append({"file": f, "f": round(V.freq(n), 3)})
            total += b
    json.dump(man, open(os.path.join(AUDIO, "manifest.json"), "w", encoding="utf8", newline="\n"), indent=1, ensure_ascii=False)
    print(total, "bytes")
