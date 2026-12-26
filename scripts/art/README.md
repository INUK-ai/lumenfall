# The people, out of the concept art

`keeper-art.js`, `people-art.js` and `ian-art.js` are made by these scripts (docs/decisions/0043) and never edited by hand.
Python 3 with numpy and Pillow, run from the repository's root:

1. `run.py`: the run and the 28 inks (`run.npz`), from `run1.png`
2. `all.py`: every motion of the keeper, from `air1`, `cut1`, `dash1`, `rest1` and the run → `keeper-art.js`
3. `people.py`: echoes, memory figures and portraits, from `c1`, `c2`, `folk1`, `folk2` → `people-art.js`
4. `ian.py`: Ian, put together from the same sheets → `ian-art.js`

`bake.py` shrinks a drawing to px and keeps its inks, `nd.py` stands in for scipy. The pose sheets were generated with GPT
Image 2.6 from this game's own concept art and are kept in the archive beside the version (`concept-art-v5.1.0.tar.gz`),
unpacked to `shots/next/keep/` and `shots/next/people/`.
