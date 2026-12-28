"""LUMENFALL — where every sound file comes from, written from the scores and the recipes themselves into audio/CREDITS.md."""
import json, os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import library as V
from foley import SOUNDS, NOTES, SOURCES
from scores import PIECES

PATH = os.path.join(V.HERE, "..", "CREDITS.md")
home = lambda n: ("VSCO 2 CE" if V.INSTRUMENTS[n][0].startswith("VSCO") else "VCSL")
rows = []
for id_, (_, _, takes) in SOUNDS.items():
    for i, t in enumerate(takes):
        f = f"audio/sfx/{id_}{'-' + str(i + 1) if len(takes) > 1 else ''}.m4a"
        used = []
        for name, *_ in t:
            a, b = name.split(":")[:2]
            used.append(f"{b} ({home(b)})" if a in ("note", "hit") else f"{b.split('/')[-1]} ({SOURCES[a][2].rsplit('/', 1)[1]})")
        rows.append((f, "effect `" + id_ + "`", ", ".join(dict.fromkeys(used))))
for kind, (inst, names) in NOTES.items():
    for n in names:
        rows.append((f"audio/sfx/note-{kind}-{n}.m4a", "the tuned cues of `audio.js`", f"{inst} ({home(inst)})"))
man = json.load(open(os.path.join(V.HERE, "..", "manifest.json"), encoding="utf8"))
for id_, m in man["pieces"].items():
    p = PIECES[id_]
    for part, s in m["stems"].items():
        if part.startswith("voice"):
            names = [p.get(part, p["voice"])[0]]
        else:
            names = [x[0] for x in (p["layers"][part] if "layers" in p else p["parts"])]
        names = [n for x in names for n in (("cello", "viola") if x == "section" else (x,))]
        rows.append(("audio/" + s["file"], f"the piece \"{id_}\", part \"{part}\"", ", ".join(f"{n} ({home(n)})" for n in dict.fromkeys(names))))
table = "| file | what it is | recordings it is made of |\n|---|---|---|\n" + "\n".join(f"| `{a}` | {b} | {c} |" for a, b, c in rows) + "\n"
links = "\n".join(f"- {u.rsplit('/', 1)[1]}: {u}" for _, _, u in SOURCES.values())
text = f"""<!-- files: written by audio/proof/credits.py -->
## Files

Everything recorded is **CC0 1.0** (public domain): nobody has to be named, and here they are all the same.

- VSCO 2 CE (Versilian Studios, Chamber Orchestra 2 Community Edition): https://github.com/sgossner/VSCO-2-CE
- VCSL (Versilian Community Sample Library): https://github.com/sgossner/VCSL
{links}

The scores are this game's own (`audio/proof/scores.py`). The libraries are not in the repository; `audio/proof/library.py` says which
folders are used, `render.py` plays the scores on them, `foley.py` lays the effects together, `pack.py` encodes (FFmpeg, AAC-LC).

{table}"""
s = open(PATH, encoding="utf8").read()
mark = "<!-- files: written by audio/proof/credits.py -->"
s = s[:s.index(mark)] if mark in s else s
open(PATH, "w", encoding="utf8", newline="\n").write(s.rstrip() + "\n\n" + text)
print(len(rows), "files")
