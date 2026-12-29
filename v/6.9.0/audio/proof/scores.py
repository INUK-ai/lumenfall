"""
LUMENFALL — the scores of v6.4, as data. Notes and lengths only; who plays them is in `parts`.

One scale for the whole garden (the white keys, so that every sound of the game is in tune anywhere) and a different home
note, metre and pace for each land. The keeper's tune is the home piece's first bar: a long note, a short one and a middle
one, going down by step (3 : 1 : 2). Every land has it in its own mode.

  chords  one per bar: "name: pad notes / bass fifth"
  lead    one bar between bars, "note:beats", r = rest. A beat is the metre's lower figure
  parts   who accompanies (names in library.py; `section` is cellos under G3 and violas above): steps are [beat, chord tone (0-3) or 'r' the bass or 'f' its fifth, octaves up, beats held, strength]
"""

PIECES = {
    "home": {
        "idea": "the garden's own piece (v2.4, Gemini's score): the same bars in three lights, and since v6.4 a second tune", "tonic": "D", "beats": 4, "bpm": 76,
        "chords": """Dm9: D3 F3 A3 E4 / D2 A2 | G/D: D3 G3 B3 D4 / D2 A2 | Fmaj7: F3 A3 C4 E4 / F2 C3 | Cadd9: C3 G3 D4 E4 / C2 G2 | Em7: E3 G3 B3 D4 / E2 B2 | Am7: A2 E3 G3 C4 / A2 E3 | Gadd9: G2 D3 A3 B3 / G2 D3 | Asus4: A2 E3 A3 D4 / A2 E3""",
        "lead": """A4:1.5 G4:.5 F4:1 r:1 | G4:2 r:.5 B4:.5 r:1 | C5:1.5 A4:1 G4:.5 r:1 | E4:2 r:2 | r:.5 G4:1 B4:1 D5:.5 r:1 | C5:1.5 A4:1 G4:.5 r:1 | B4:1.5 A4:1 G4:.5 r:1 | E4:1 D4:1.5 r:1.5""",
        "lead2": """F5:1.5 E5:.5 D5:1 r:1 | B4:1 D5:2 r:1 | A4:1 C5:1 E5:1.5 D5:.5 | C5:2 r:2 | r:1 B4:1 D5:1 E5:1 | C5:1.5 B4:.5 A4:1 r:1 | B4:1 A4:1 G4:2 | A4:2 r:2""",
        "voice": ["tenorrec", {}, 1.0], "voice2": ["violin", {"soft": .7, "lp": 4200}, .80],
        "layers": {
            "bed": [["section", {"soft": .8, "lp": 1500}, .28, "pad"], ["harp", {"soft": .3}, .72, [[0, "r", 0, 2.5, 1], [3, "f", 0, 1, .6]]], ["basspizz", {"soft": .5}, .34, [[0, "r", 0, 2.5, 1]]]],
            "top": [["harp", {"soft": .4}, .70, [[k / 2, [0, 1, 2, 3, 2, 1, 2][k], 1, .5, 1 if k % 4 == 0 else .72] for k in range(7)]], ["piano", {"soft": .8}, .34, [[0, 3, 1, 2, .8], [2.5, 1, 1, 1, .6]], [1, 3, 5, 7]]],
            "sleep": [["section", {"soft": 1}, .34, "open"], ["vibesbow", {}, .22, [[0, 3, 1, 3.6, .8]], [0, 2, 4, 6]], ["piano", {"soft": 1}, .50, [[0, "r", 1, 3, 1]]], ["piano", {"soft": 1}, .38, [[1.5, 2, 1, 1, .9]], [0, 3, 5]], ["piano", {"soft": 1}, .34, [[3, 1, 1, 1, .8]], [1, 6]]],
        },
        "room": [2.8, .34, 3400],
    },
    "dawn": {
        "idea": "the home piece the morning after, lifted from D dorian to D major", "tonic": "D", "beats": 4, "bpm": 76,
        "chords": """Dmaj9: D3 F#3 A3 E4 / D2 A2 | G/D: D3 G3 B3 D4 / D2 A2 | Bm7: B2 F#3 A3 D4 / B2 F#3 | Gmaj7: G2 D3 F#3 B3 / G2 D3 | Em7: E3 G3 B3 D4 / E2 B2 | Aadd9: A2 E3 B3 C#4 / A2 E3 | Gadd9: G2 D3 A3 B3 / G2 D3 | Dmaj7/A: A2 D3 F#3 A3 / A2 E3""",
        "lead": """A4:1.5 G4:.5 F#4:1 r:1 | G4:2 r:.5 B4:.5 r:1 | D5:1.5 A4:1 G4:.5 r:1 | E4:2 r:2 | r:.5 G4:1 B4:1 D5:.5 r:1 | C#5:1.5 A4:1 G4:.5 r:1 | B4:1.5 A4:1 G4:.5 r:1 | E4:1 F#4:2.5 r:.5""",
        "voice": ["flute", {}, 1.0],
        "parts": [["section", {"soft": .4}, .52, "pad"], ["violins", {"soft": .8}, .34, "high"], ["harp", {}, .75, [[0, "r", 0, 2.5, 1], [3, "f", 0, 1, .6]]], ["basspizz", {"soft": .4}, .60, [[0, "r", 0, 2.5, 1]]],
                  ["harp", {"soft": .2}, .70, [[k / 2, [0, 1, 2, 3, 2, 1, 2][k], 1, .5, 1 if k % 4 == 0 else .72] for k in range(7)]], ["glock", {"soft": .8}, .34, [[0, 3, 2, 2, 1]], [0, 2, 4, 6]]],
        "room": [3.2, .36, 5200],
    },
    "water": {
        "idea": "vaults with water under them: six in a bar, always going down the pipe", "tonic": "A", "beats": 6, "bpm": 162,
        "chords": """Am9: A3 E4 G4 C5 / A2 E3 | Em7: B3 E4 G4 D5 / E2 B2 | Fmaj7: A3 C4 E4 A4 / F2 C3 | C/E: G3 C4 E4 G4 / E2 C3
                     Dm9: A3 D4 F4 E4 / D2 A2 | Am/C: A3 C4 E4 A4 / C3 A2 | G: G3 B3 D4 A4 / G2 D3 | Em7: G3 B3 E4 D5 / E2 B2
                     Fmaj7: A3 C4 E4 A4 / F2 C3 | G6: B3 D4 E4 G4 / G2 D3 | Em7: G3 B3 E4 D5 / E2 B2 | Am: A3 C4 E4 C5 / A2 E3
                     Dm7: A3 D4 F4 C5 / D2 A2 | Am/C: A3 C4 E4 C5 / C3 A2 | G: G3 B3 D4 B4 / G2 D3 | Em7: G3 B3 E4 D5 / E2 B2""",
        "lead": """E5:3 D5:1 C5:2 | B4:4 r:2 | A4:3 B4:1 C5:2 | G4:3 r:3 | r:1 A4:2 D5:3 | C5:3 r:3 | B4:3 C5:1 D5:2 | B4:4 r:2
                   F5:3 E5:1 D5:2 | D5:3 r:3 | G5:3 F5:1 E5:2 | C5:3 r:3 | r:1 A4:2 D5:3 | C5:3 r:3 | B4:3 A4:1 G4:2 | B4:3 r:3""",
        "voice": ["altorec", {}, .95],
        "parts": [
            ["section", {"soft": 1, "lp": 1300}, .26, "pad"],
            ["bigharp", {"soft": .5, "lp": 2800}, .74, [[0, 0, 0, 1, 1], [1, 1, 0, 1, .62], [2, 2, 0, 1, .7], [3, 3, 0, 1, .86], [4, 2, 0, 1, .6], [5, 1, 0, 1, .55]]],
            ["cellopizz", {"soft": .4}, .46, [[0, "r", 0, 5, 1]]],
            ["marimba", {"soft": .8}, .34, [[0, 0, 1, 1, .8], [3, 2, 1, 1, .6]], [2, 3, 6, 7, 10, 11, 14, 15]],
            ["vibes", {"soft": .8}, .36, [[4, 3, 1, 1, 1]], [1, 3, 6, 9, 11, 14]],
        ],
        "room": [3.4, .42, 3600],
    },
    "bell": {
        "idea": "bronze hung from roots: nobody hurries, every stroke is let finish, and a low string remembers", "tonic": "G", "beats": 4, "bpm": 64,
        "chords": """G5: G2 D3 G3 D4 / G2 D3 | F/G: F2 C3 A3 C4 / G2 C3 | C/G: G2 C3 E3 G3 / G2 C3 | G5: G2 D3 G3 D4 / G2 D3
                     Dm7: F2 A2 C3 D3 / D2 A2 | F: F2 C3 F3 A3 / F2 C3 | C: G2 C3 G3 C4 / C2 G2 | Gsus: G2 C3 D3 G3 / G2 D3
                     Am7: A2 E3 G3 C4 / A2 E3 | Em7: E2 B2 D3 G3 / E2 B2 | Dm7: D2 A2 C3 F3 / D2 A2 | F: F2 C3 F3 A3 / F2 C3""",
        "lead": """D4:1.5 C4:.5 B3:1 r:1 | r:2 A3:1 C4:1 | E4:1.5 D4:.5 C4:2 | D4:3 r:1 | r:1 A3:1 C4:1 D4:1 | A3:1.5 G3:.5 F3:2 | G3:3 r:1 | r:4
                   E4:1.5 D4:.5 C4:1 r:1 | D4:2 B3:1 r:1 | A3:2 C4:1 D4:1 | C4:2 r:2""",
        "voice": ["cello", {"soft": 1, "lp": 1700}, .85],
        "parts": [
            ["organ", {"soft": .8}, .19, "pad"], ["pedal", {}, .16, [[0, "r", 0, 3.9, 1]]],
            ["tubular", {"soft": .9, "lp": 2500}, .60, [[0, "r", 2, 4, 1]], [0, 4, 8]],
            ["chimes", {"soft": .6}, .40, [[2, "f", 2, 2, 1]], [2, 6, 10]],
            ["harp", {"soft": .4}, .50, [[0, "r", 0, 3, 1], [2, 1, 0, 1, .5], [3, 2, 0, 1, .55]]],
        ],
        "room": [4.6, .46, 2600],
    },
    "root": {
        "idea": "under the earth: a heart far down, and one pipe that says a little and listens", "tonic": "E", "beats": 4, "bpm": 64,
        "chords": """Em: E3 B3 E4 G4 / E2 B2 | Em: E3 B3 E4 G4 / E2 B2 | F/E: F3 A3 C4 F4 / E2 C3 | Em: E3 B3 E4 G4 / E2 B2
                     Dm: D3 A3 D4 F4 / D2 A2 | F: F3 A3 C4 F4 / F2 C3 | G: G3 B3 D4 G4 / G2 D3 | Em: E3 B3 E4 G4 / E2 B2
                     Am: E3 A3 C4 E4 / A2 E3 | F: F3 A3 C4 F4 / F2 C3 | F/E: F3 A3 C4 F4 / E2 C3 | Em: E3 B3 E4 G4 / E2 B2""",
        "lead": """G4:1.5 F4:.5 E4:1 r:1 | r:4 | A4:1.5 G4:.5 F4:1 r:1 | E4:3 r:1 | r:4 | r:1 F4:1 A4:2 | B4:2 r:2 | r:4
                   C5:1.5 B4:.5 A4:1 r:1 | A4:1.5 G4:.5 F4:2 | r:2 F4:1 F4:1 | E4:3 r:1""",
        "voice": ["bassrec", {}, 1.0],
        "parts": [
            ["cello", {"soft": 1}, .20, "pad"], ["bass", {"soft": .8}, .36, [[0, "r", 0, 3.8, 1]]],
            ["frame", {"soft": .4, "lp": 420}, .62, [[0, "r", 0, 1, 1], [.6, "r", 0, 1, .45], [2, "r", 0, 1, .65]], [0, 1, 2, 4, 5, 6, 8, 9, 10]],
            ["marimba", {"soft": .7}, .42, [[0, "r", 1, 2, 1], [2.5, 1, 0, 1, .55]]],
            ["kalimba", {"lp": 1600}, .26, [[3.5, 3, 0, 1, 1]], [1, 4, 7, 9]],
        ],
        "room": [2.6, .34, 1500],
    },
    "glass": {
        "idea": "over the panes: three in a bar and hardly a floor; the fourth of the scale is left bright", "tonic": "F", "beats": 3, "bpm": 98,
        "chords": """F: A3 C4 F4 A4 / F2 C3 | G/F: G3 B3 D4 G4 / F2 D3 | F: A3 C4 F4 C5 / F2 C3 | Em7: G3 B3 E4 G4 / E2 B2 | Am: A3 C4 E4 A4 / A2 E3 | G: G3 B3 D4 G4 / G2 D3 | F: A3 C4 F4 A4 / F2 C3 | C: G3 C4 E4 G4 / C3 G2
                     Dm: A3 D4 F4 A4 / D2 A2 | Em: G3 B3 E4 B4 / E2 B2 | F: A3 C4 F4 C5 / F2 C3 | G: B3 D4 G4 B4 / G2 D3 | Am: A3 C4 E4 C5 / A2 E3 | Em: G3 B3 E4 B4 / E2 B2 | F: A3 C4 F4 A4 / F2 C3 | G: B3 D4 G4 B4 / G2 D3
                     F: A3 C4 F4 C5 / F2 C3 | G/F: B3 D4 G4 B4 / F2 D3 | Em7: G3 B3 E4 D5 / E2 B2 | Am: A3 C4 E4 C5 / A2 E3 | Dm7: A3 C4 F4 A4 / D2 A2 | G: G3 B3 D4 G4 / G2 D3 | F: A3 C4 F4 A4 / F2 C3 | C: G3 C4 E4 G4 / C3 G2""",
        "lead": """C5:1.5 B4:.5 A4:1 | B4:2 D5:1 | C5:1.5 B4:.5 A4:1 | G4:2 r:1 | A4:1 C5:1 E5:1 | D5:2 B4:1 | C5:2 A4:1 | G4:2 r:1
                   D5:1 E5:1 F5:1 | G5:2 r:1 | A5:1.5 G5:.5 F5:1 | D5:2 r:1 | C5:1 D5:1 E5:1 | G5:2 E5:1 | F5:2 r:1 | D5:2 r:1
                   r:3 | r:3 | G5:1.5 F5:.5 E5:1 | C5:2 r:1 | F5:1.5 E5:.5 D5:1 | B4:2 r:1 | A4:1 B4:1 C5:1 | E5:2 r:1""",
        "voice": ["ocarina", {}, .70],
        "parts": [
            ["wine", {}, .16, [[0, 3, 1, 2.9, 1], [0, 1, 1, 2.9, .7]]], ["viola", {"soft": 1}, .20, "pad"],
            ["kalimba", {"lp": 1700}, .26, [[0, 0, 1, 1, 1], [1, 2, 1, .5, .5], [1.5, 1, 1, .5, .32], [2, 3, 0, 1, .58]]],
            ["bigharp", {"soft": .8, "lp": 2000}, .44, [[0, "r", 0, 2.6, 1]]],
            ["vibes", {"soft": .8}, .20, [[.5, 3, 1, 1, .8], [2.5, 1, 2, 1, .6]], [1, 3, 5, 7, 9, 11, 13, 15, 17, 19, 21, 23]],
        ],
        "room": [3.0, .36, 6000],
    },
    "salt": {
        "idea": "a walking song that has forgotten its words", "tonic": "G", "beats": 4, "bpm": 96,
        "chords": """G: G3 B3 D4 G4 / G2 D3 | F: F3 A3 C4 F4 / F2 C3 | C: G3 C4 E4 G4 / C3 G2 | G: G3 B3 D4 G4 / G2 D3 | G: G3 B3 D4 G4 / G2 D3 | Dm: F3 A3 D4 F4 / D2 A2 | F: F3 A3 C4 F4 / F2 C3 | G: G3 B3 D4 G4 / G2 D3
                     C: G3 C4 E4 G4 / C3 G2 | G: G3 B3 D4 G4 / G2 D3 | F: F3 A3 C4 F4 / F2 C3 | C: G3 C4 E4 G4 / C3 G2 | Am: E3 A3 C4 E4 / A2 E3 | Em: G3 B3 E4 G4 / E2 B2 | F: F3 A3 C4 F4 / F2 C3 | F/G: F3 A3 C4 F4 / G2 D3""",
        "lead": """D5:1.5 C5:.5 B4:1 G4:1 | A4:1 C5:2 r:1 | E5:1.5 D5:.5 C5:1 E5:1 | D5:3 r:1 | G5:1.5 F5:.5 D5:1 B4:1 | F5:1.5 E5:.5 D5:1 r:1 | C5:1 A4:2 r:1 | B4:3 r:1
                   C5:1 D5:1 E5:2 | D5:1 B4:2 r:1 | C5:1 D5:1 F5:1 r:1 | E5:3 r:1 | C5:1.5 B4:.5 A4:1 C5:1 | B4:1 G4:2 r:1 | A4:1 C5:1 D5:1 C5:1 | A4:2 r:2""",
        "voice": ["oboe", {}, .85],
        "parts": [
            ["section", {"soft": .9}, .27, "pad"], ["basspizz", {"soft": .3}, .50, [[0, "r", 0, 1.6, 1], [2, "f", 0, 1.6, .75]]],
            ["strum", {"soft": .7, "lp": 2300}, .42, [[0, 0, 0, 1, .9], [1, 1, 0, .5, .6], [1.02, 2, 0, .5, .6], [2, 0, 0, 1, .75], [3, 1, 0, .5, .6], [3.02, 3, 0, .5, .55], [3.5, 2, 0, .5, .4]]],
            ["frame", {"soft": .7}, .36, [[0, "r", 0, 1, 1], [2, "r", 0, 1, .5]]],
        ],
        "room": [2.8, .32, 4200],
    },
    "snow": {
        "idea": "a small box wound once, playing to a yard where nobody has walked", "tonic": "C", "beats": 3, "bpm": 76,
        "chords": """C: G3 C4 E4 G4 / C3 G2 | G/B: G3 B3 D4 G4 / B2 G2 | Am7: G3 C4 E4 A4 / A2 E3 | Fmaj7: A3 C4 E4 A4 / F2 C3 | C/E: G3 C4 E4 G4 / E3 C3 | Dm7: A3 C4 F4 A4 / D3 A2 | F: A3 C4 F4 A4 / F2 C3 | G: G3 B3 D4 G4 / G2 D3
                     Am: A3 C4 E4 A4 / A2 E3 | Em: G3 B3 E4 G4 / E2 B2 | F: A3 C4 F4 A4 / F2 C3 | C/E: G3 C4 E4 G4 / E2 C3 | Dm7: A3 C4 F4 A4 / D3 A2 | Am: A3 C4 E4 A4 / A2 E3 | F: A3 C4 F4 A4 / F2 C3 | Gsus: G3 C4 D4 G4 / G2 D3""",
        "lead": """G5:1.5 F5:.5 E5:1 | D5:2 r:1 | E5:1.5 D5:.5 C5:1 | A4:2 r:1 | r:1 C5:1 E5:1 | F5:2 D5:1 | C5:1 D5:1 F5:1 | G5:2 r:1
                   C6:1.5 B5:.5 A5:1 | G5:2 r:1 | A5:1.5 G5:.5 F5:1 | E5:2 r:1 | r:1 D5:1 F5:1 | E5:2 C5:1 | A4:1 C5:1 D5:1 | D5:2 r:1""",
        "voice": ["glock", {"soft": .6, "lp": 2000}, .85],
        "parts": [
            ["viola", {"soft": 1}, .30, "pad"],
            ["piano", {"soft": .9}, .50, [[0, 0, 1, 1, .9], [1, 2, 1, 1, .5], [2, 1, 1, 1, .6]]],
            ["harp", {"soft": .5}, .55, [[0, "r", 0, 3, 1]], [0, 2, 4, 6, 8, 10, 12, 14, 15]],
            ["vibesbow", {}, .26, [[0, 2, 1, 2.9, 1]], [3, 7, 11, 15]],
        ],
        "room": [3.6, .40, 5200],
    },
    "mint": {
        "idea": "a dance on a hill: three, three and two, and nobody watching", "tonic": "D", "beats": 4, "bpm": 100,
        "chords": """Dm: F3 A3 D4 F4 / D2 A2 | C: E3 G3 C4 E4 / C3 G2 | G/B: G3 B3 D4 G4 / B2 D3 | Dm: F3 A3 D4 A4 / D2 A2 | Dm: F3 A3 D4 F4 / D2 A2 | F: F3 A3 C4 F4 / F2 C3 | C: E3 G3 C4 G4 / C3 G2 | Dm: F3 A3 D4 F4 / D2 A2
                     F: F3 A3 C4 F4 / F2 C3 | G: G3 B3 D4 G4 / G2 D3 | Am: E3 A3 C4 E4 / A2 E3 | G: G3 B3 D4 G4 / G2 D3 | F: F3 A3 C4 F4 / F2 C3 | C: E3 G3 C4 G4 / C3 G2 | G: G3 B3 D4 G4 / G2 D3 | Am: E3 A3 C4 E4 / A2 E3""",
        "lead": """A4:1.5 G4:.5 F4:1 D4:1 | E4:1 G4:1 E4:1 r:1 | B4:1.5 A4:.5 G4:1 D5:1 | A4:2 r:2 | D5:1.5 C5:.5 A4:1 F4:1 | A4:1 C5:1 A4:1 r:1 | G4:1.5 F4:.5 E4:1 G4:1 | D4:2 r:2
                   C5:1.5 B4:.5 A4:1 C5:1 | B4:1 D5:1 B4:1 r:1 | E5:1.5 D5:.5 C5:1 A4:1 | B4:2 r:2 | A4:1 C5:1 F5:1.5 E5:.5 | E5:1 C5:1 G4:1 r:1 | B4:1.5 A4:.5 G4:1 B4:1 | A4:2 r:2""",
        "voice": ["violin", {"soft": 1, "lp": 2000}, .85],
        "parts": [
            ["section", {"soft": .8}, .26, "pad"], ["basspizz", {}, .50, [[0, "r", 0, 1.4, 1], [3, "f", 0, 1, .7]]],
            ["strum", {"soft": .6, "lp": 2400}, .46, [[0, 0, 0, 1.4, 1], [1.5, 1, 0, 1, .7], [2, 3, 0, 1, .5], [3, 2, 0, 1, .8], [3.5, 3, 0, .5, .5]]],
            ["framelet", {"soft": .8}, .34, [[0, "r", 0, 1, 1], [1.5, "r", 0, 1, .5], [3, "r", 0, 1, .65]]],
            ["shaker", {"lp": 4500}, .09, [[.5, 0, 0, 1, .5], [1, 0, 0, 1, .7], [2, 0, 0, 1, .6], [2.5, 0, 0, 1, .7], [3.5, 0, 0, 1, .8]]],
        ],
        "room": [2.0, .24, 5200],
    },
    "ian": {
        "idea": "the keeper's tune climbs instead of falling, over and over, and never gets to say its end", "tonic": "D", "beats": 4, "bpm": 94,
        "chords": """Dm: D3 A3 D4 F4 / D2 A2 | Dm: D3 A3 D4 F4 / D2 A2 | C/D: C3 G3 C4 E4 / D2 G2 | G/D: D3 G3 B3 D4 / D2 B2 | Am: E3 A3 C4 E4 / A2 E3 | F: F3 A3 C4 F4 / F2 C3 | C: E3 G3 C4 G4 / C3 G2 | Dm: D3 A3 D4 F4 / D2 A2
                     F: F3 A3 C4 F4 / F2 C3 | G: G3 B3 D4 G4 / G2 D3 | Am: E3 A3 C4 E4 / A2 E3 | Em: E3 G3 B3 E4 / E2 B2 | F: F3 A3 C4 F4 / F2 C3 | C: E3 G3 C4 G4 / C3 G2 | G: G3 B3 D4 G4 / G2 D3 | Am: E3 A3 C4 E4 / A2 E3""",
        "layers": {
            "one": [
                ["section", {"soft": .3}, .36, "pad"], ["bass", {"soft": .3}, .42, [[0, "r", 0, 3.9, 1]]],
                ["cello", {"attack": .02, "rel": .16}, .62, "climb"],
                ["timpani", {"soft": .5}, .50, [[0, "r", 0, 1, 1], [2.5, "r", 0, 1, .55]]],
            ],
            "two": [
                ["cellospic", {}, .62, [[0, "r", 0, .3, 1], [.5, "r", 0, .22, .5], [1, "r", 0, .22, .55], [1.5, "f", 0, .3, .95], [2, "r", 0, .22, .55], [2.5, "r", 0, .22, .5], [3, "f", 0, .3, .9], [3.5, "r", 0, .22, .6]]],
                ["violaspic", {}, .44, [[.5, 1, 0, .3, .6], [1.5, 2, 0, .3, .9], [2.5, 1, 0, .3, .6], [3.5, 2, 0, .3, .8]]],
            ],
            "three": [
                ["darbuka", {}, .40, [[.5, "r", 0, 1, .45], [1, "r", 0, 1, .7], [1.5, "r", 0, 1, .9], [2.75, "r", 0, 1, .4], [3, "r", 0, 1, .8], [3.5, "r", 0, 1, 1]]],
                ["bigdrum", {"soft": .5}, .36, [[0, "r", 0, 1, 1], [1.5, "r", 0, 1, .8], [3, "r", 0, 1, .7]]],
                ["horn", {"soft": .7, "attack": .06, "lp": 1500}, .24, [[0, "r", 1, 1.4, 1], [1.5, "f", 1, 2.3, .9]]],
            ],
        },
        "room": [1.9, .22, 3000],
    },
    "toll": {
        "idea": "a bell with a crack in it walks: three and two, one leg shorter than the other", "tonic": "D", "beats": 5, "bpm": 82,
        "chords": """Dm: D3 A3 D4 F4 / D2 A2 | Dm: D3 A3 D4 F4 / D2 A2 | F/D: F3 A3 C4 F4 / D2 C3 | Em/D: E3 G3 B3 E4 / D2 B2 | F: F3 A3 C4 F4 / F2 C3 | Dm: D3 A3 D4 F4 / D2 A2
                     Am: E3 A3 C4 E4 / A2 E3 | G: D3 G3 B3 D4 / G2 D3 | F: C3 F3 A3 C4 / F2 C3 | Em: E3 G3 B3 E4 / E2 B2 | G: G3 B3 D4 G4 / G2 D3 | Am: E3 A3 C4 E4 / A2 E3""",
        "layers": {
            "one": [
                ["cellotrem", {"soft": .5}, .30, "pad"], ["bass", {"soft": .2}, .46, [[0, "r", 0, 2.9, 1], [3, "r", 0, 1.9, .8]]],
                ["bigdrum", {"soft": .3}, .72, [[0, "r", 0, 1, 1], [3, "r", 0, 1, .7]]],
                ["tubular", {"soft": .2}, .44, [[0, "r", 1, 5, 1]], [0, 3, 6, 9]],
            ],
            "two": [
                ["cellospic", {}, .70, [[0, "r", 0, .8, 1], [1, "r", 0, .4, .6], [1.5, "r", 0, .4, .6], [2, "f", 0, .8, .8], [3, "r", 0, .8, .9], [4, "f", 0, .8, .7]]],
                ["frame", {}, .50, [[2, "r", 0, 1, .7], [4, "r", 0, 1, .8], [4.5, "r", 0, 1, .5]]],
            ],
            "three": [
                ["timpani", {"soft": .3}, .46, [[k / 2, "r", 0, 1, [1, .4, .55, .75, .5, .4, 1, .5, .8, .6][k]] for k in range(10)]],
                ["brake", {"soft": .2, "lp": 4200}, .26, [[0, "r", 0, 1, .9], [3, "f", 0, 1, .75]]],
                ["trombone", {"soft": .8, "lp": 1700}, .23, [[0, "r", 0, .5, 1], [1.5, "r", 0, .4, .7], [3, "f", 0, .5, .95], [4, "r", 0, .4, .6]]],
                ["violaspic", {}, .40, [[k / 2, 1, 0, .22, [1, .5, .6, .5, .7, .5, 1, .5, .8, .6][k]] for k in range(10)]],
            ],
        },
        "room": [2.2, .24, 2600],
    },
    "silver": {                                                                  # (v6.7; stands last, so that the seeds of the others stay as they were)
        "idea": "five in a bar that read the same from both ends; the keeper's tune goes down for eight bars, and its mirror comes up again", "tonic": "A", "beats": 5, "bpm": 92,
        "chords": """Am: A3 C4 E4 A4 / A2 E3 | F: A3 C4 F4 A4 / F2 C3 | C: G3 C4 E4 G4 / C3 G2 | G: G3 B3 D4 G4 / G2 D3 | Dm: A3 D4 F4 A4 / D2 A2 | Am/C: A3 C4 E4 A4 / C3 A2 | F: A3 C4 F4 C5 / F2 C3 | Em: G3 B3 E4 G4 / E2 B2
                     Em: G3 B3 E4 G4 / E2 B2 | F: A3 C4 F4 C5 / F2 C3 | Am/C: A3 C4 E4 A4 / C3 A2 | Dm: A3 D4 F4 A4 / D2 A2 | G: G3 B3 D4 G4 / G2 D3 | C: G3 C4 E4 G4 / C3 G2 | F: A3 C4 F4 A4 / F2 C3 | Am: A3 C4 E4 A4 / A2 E3""",
        "lead": """E5:1.5 D5:.5 C5:1 r:2 | A4:1 C5:2 r:2 | G4:1 C5:1 E5:2 r:1 | D5:3 r:2 | F5:1.5 E5:.5 D5:1 A4:1 r:1 | C5:2 A4:2 r:1 | A4:1 C5:1 F5:2 r:1 | r:1 E5:3 r:1
                   r:1 E5:3 r:1 | r:1 F5:2 C5:1 A4:1 | r:1 A4:2 C5:2 | r:1 A4:1 D5:1 E5:.5 F5:1.5 | r:2 D5:3 | r:1 E5:2 C5:1 G4:1 | r:2 C5:2 A4:1 | r:2 C5:1 D5:.5 E5:1.5""",
        "voice": ["altorec", {"soft": .7, "lp": 2200}, .68],
        "parts": [
            ["viola", {"soft": 1}, .18, "pad"], ["wine", {}, .12, [[0, 2, 1, 4.8, 1]], [0, 3, 4, 7, 8, 11, 12, 15]],
            ["bigharp", {"soft": .6, "lp": 2600}, .50, [[0, "r", 0, 4, 1], [1, 1, 0, 1, .6], [2, 2, 0, 1, .7], [2.5, 3, 0, 1, .8], [3, 2, 0, 1, .7], [4, 1, 0, 1, .6]]],
            ["cellopizz", {"soft": .5}, .30, [[0, "r", 0, 2, 1], [2.5, "f", 0, 2, .6]]],
            ["vibesbow", {}, .22, [[0, 3, 1, 4.6, 1]], [1, 5, 10, 14]],
            ["glock", {"soft": .8, "lp": 2600}, .16, [[2.5, 0, 2, 2, 1]], [0, 2, 5, 7, 8, 10, 13, 15]],
        ],
        "room": [3.6, .40, 4200],
    },
    "shade": {                                                                   # (v6.8)
        "idea": "a cradle song for a cradle nobody lies in: three in a bar, rocked, and the last note never quite home", "tonic": "E", "beats": 3, "bpm": 66,
        "chords": """Em: E3 G3 B3 E4 / E2 B2 | F/E: F3 A3 C4 E4 / E2 C3 | Em: E3 G3 B3 E4 / E2 B2 | Dm: D3 F3 A3 D4 / D2 A2 | Am: E3 A3 C4 E4 / A2 E3 | F: F3 A3 C4 F4 / F2 C3 | Dm: F3 A3 D4 F4 / D2 A2 | Em: E3 G3 B3 E4 / E2 B2
                     C: G3 C4 E4 G4 / C3 G2 | G: G3 B3 D4 G4 / G2 D3 | Am: A3 C4 E4 A4 / A2 E3 | F: F3 A3 C4 F4 / F2 C3 | Dm: F3 A3 D4 F4 / D2 A2 | Em: E3 G3 B3 E4 / E2 B2 | F/E: F3 A3 C4 F4 / E2 C3 | Em: E3 G3 B3 E4 / E2 B2""",
        "lead": """B4:1.5 A4:.5 G4:1 | A4:2 r:1 | G4:1.5 F4:.5 E4:1 | F4:2 r:1 | C5:1.5 B4:.5 A4:1 | A4:1 C5:1 r:1 | F4:1.5 G4:.5 A4:1 | G4:2 r:1
                   E5:1.5 D5:.5 C5:1 | B4:2 r:1 | C5:1.5 B4:.5 A4:1 | C5:1 A4:1 r:1 | A4:1.5 G4:.5 F4:1 | G4:1 E4:1 r:1 | r:1 F4:2 | F4:1 E4:1 r:1""",
        "voice": ["viola", {"soft": .9, "lp": 1500}, .72],
        "parts": [
            ["cello", {"soft": 1}, .20, "open"], ["bigharp", {"soft": .6, "lp": 2200}, .56, [[0, "r", 0, 2.8, 1], [1, 1, 0, 1.6, .55], [2, 2, 0, 1, .65]]],
            ["kalimba", {"lp": 1700}, .38, [[1.5, 3, 0, 1.4, 1], [2.5, 2, 0, 1, .6]], [1, 3, 5, 7, 9, 11, 13]],
            ["wine", {}, .17, [[0, 2, 1, 2.9, 1]], [2, 3, 6, 7, 10, 11, 14, 15]],
            ["frame", {"soft": .6, "lp": 360}, .30, [[0, "r", 0, 1, 1], [2, "r", 0, 1, .45]], [0, 2, 4, 6, 8, 10, 12, 14]],
        ],
        "room": [3.2, .40, 2800],
    },
    "nest": {
        "idea": "the same cradle song rocked much too hard, by one who has been awake too long", "tonic": "E", "beats": 6, "bpm": 276,
        "chords": """Em: E3 G3 B3 E4 / E2 B2 | Em: E3 G3 B3 E4 / E2 B2 | F/E: F3 A3 C4 F4 / E2 C3 | F/E: F3 A3 C4 F4 / E2 C3 | Em: E3 G3 B3 E4 / E2 B2 | G: G3 B3 D4 G4 / G2 D3 | F: F3 A3 C4 F4 / F2 C3 | Dm: F3 A3 D4 F4 / D2 A2
                     Am: E3 A3 C4 E4 / A2 E3 | Am: E3 A3 C4 E4 / A2 E3 | F: F3 A3 C4 F4 / F2 C3 | C: G3 C4 E4 G4 / C3 G2 | Dm: F3 A3 D4 F4 / D2 A2 | F: F3 A3 C4 F4 / F2 C3 | F/E: F3 A3 C4 F4 / E2 C3 | Em: E3 G3 B3 E4 / E2 B2""",
        "layers": {
            "one": [
                ["section", {"soft": .4}, .30, "pad"], ["basspizz", {}, .52, [[0, "r", 0, 2.6, 1], [3, "f", 0, 2.6, .75]]],
                ["bigharp", {"soft": .3, "lp": 2800}, .50, [[0, "r", 1, 1, 1], [1, 1, 0, 1, .55], [2, 2, 0, 1, .65], [3, 3, 0, 1, .9], [4, 2, 0, 1, .55], [5, 1, 0, 1, .6]]],
                ["frame", {"soft": .2}, .46, [[0, "r", 0, 1, 1], [3, "r", 0, 1, .7], [5, "r", 0, 1, .4]]],
            ],
            "two": [
                ["cellospic", {}, .60, [[k, "r" if k % 3 == 0 else "f", 0, .7, [1, .5, .6, .95, .5, .7][k]] for k in range(6)]],
                ["violaspic", {}, .40, [[2, 1, 0, .6, .7], [3, 3, 0, .6, 1], [5, 2, 0, .6, .8]]],
            ],
            "three": [
                ["timpani", {"soft": .3}, .44, [[0, "r", 0, 1, 1], [2, "r", 0, 1, .5], [3, "r", 0, 1, .85], [4, "r", 0, 1, .4], [5, "r", 0, 1, .65]]],
                ["darbuka", {}, .34, [[1, "r", 0, 1, .5], [2, "r", 0, 1, .8], [4, "r", 0, 1, .6], [5, "r", 0, 1, 1]]],
                ["violins", {"soft": .5, "lp": 3200}, .26, "high"],
            ],
        },
        "room": [2.0, .24, 3000],
    },
    "hollow": {                                                                  # (v6.9)
        "idea": "a great clock with nobody to look at it: a pendulum, bare fifths, and the keeper's tune that goes round and comes back to nobody", "tonic": "C", "beats": 4, "bpm": 68,
        "chords": """Csus2: C3 G3 C4 D4 / C2 G2 | Csus2: C3 G3 D4 G4 / C2 G2 | Am: A2 E3 A3 E4 / A2 E3 | Gsus: G2 D3 G3 D4 / G2 D3 | Fadd9: F3 C4 F4 G4 / F2 C3 | C: E3 G3 C4 D4 / C2 G2 | Dadd9: D3 A3 D4 E4 / D2 A2 | Gsus4: G3 C4 D4 G4 / G2 D3
                     Am: A3 C4 E4 A4 / A2 E3 | Em: G3 B3 E4 G4 / E2 B2 | Fadd9: F3 A3 C4 G4 / F2 C3 | C: E3 G3 C4 E4 / C2 G2 | Dm: D3 A3 D4 F4 / D2 A2 | Am: E3 A3 C4 E4 / A2 E3 | Fadd9: F3 G3 C4 F4 / F2 C3 | Csus2: C3 G3 C4 D4 / C2 G2""",
        "lead": """G4:1.5 F4:.5 E4:1 r:1 | D4:3 r:1 | E4:1.5 D4:.5 C4:1 r:1 | D4:2 r:2 | A4:1.5 G4:.5 F4:1 r:1 | G4:2 E4:1 r:1 | F4:1.5 E4:.5 D4:1 r:1 | D4:1 C4:2 r:1
                   C5:1.5 B4:.5 A4:1 r:1 | B4:2 G4:1 r:1 | A4:1.5 G4:.5 F4:1 C5:1 | G4:3 r:1 | F4:1.5 G4:.5 A4:1 r:1 | E4:2 C4:1 r:1 | r:1 F4:1.5 E4:.5 C4:1 | D4:3 r:1""",
        "voice": ["clarinet", {"soft": .9, "lp": 1800}, .70],
        "parts": [
            ["cello", {"soft": 1}, .20, "open"], ["pedal", {}, .16, [[0, "r", 0, 3.9, 1]], [0, 1, 4, 5, 8, 9, 12, 13]],
            ["violapizz", {"soft": .5, "lp": 2600}, .40, [[0, "r", 1, 1, 1], [1, "f", 1, 1, .5], [2, "r", 1, 1, .85], [3, "f", 1, 1, .5]]],
            ["bigharp", {"soft": .6, "lp": 2400}, .46, [[0, "r", 0, 3.8, 1], [1.5, 2, 0, 1.6, .5], [2.5, 3, 0, 1.4, .6]], [0, 2, 4, 5, 8, 10, 11, 12, 14]],
            ["psaltery", {"soft": .8, "lp": 3200}, .13, [[0, 1, 1, 3.8, 1]], [2, 3, 6, 7, 10, 11, 14, 15]],
            ["vibesbow", {}, .24, [[0, 3, 1, 3.7, 1]], [1, 5, 9, 13]],
        ],
        "room": [3.8, .42, 3000],
    },
    "beacon": {
        "idea": "the same clock wound up again: it goes about, it stops and looks, and each weight that falls lets it run faster", "tonic": "A", "beats": 4, "bpm": 88,
        "chords": """Am: A2 E3 A3 E4 / A2 E3 | Am: A2 E3 A3 E4 / A2 E3 | F/A: F3 A3 C4 F4 / A2 F3 | F: F3 A3 C4 F4 / F2 C3 | C: E3 G3 C4 E4 / C2 G2 | G: D3 G3 B3 D4 / G2 D3 | Dm: D3 F3 A3 D4 / D2 A2 | Em: E3 G3 B3 E4 / E2 B2
                     Am: E3 A3 C4 E4 / A2 E3 | Am: E3 A3 C4 E4 / A2 E3 | F: F3 A3 C4 F4 / F2 C3 | C: G3 C4 E4 G4 / C3 G2 | Dm: F3 A3 D4 F4 / D2 A2 | F: F3 A3 C4 F4 / F2 C3 | Em: E3 G3 B3 E4 / E2 B2 | Am: E3 A3 C4 E4 / A2 E3""",
        "layers": {
            "one": [
                ["section", {"soft": .5}, .30, "pad"], ["pedal", {}, .15, [[0, "r", 0, 3.9, 1]]],
                ["violapizz", {"soft": .2, "lp": 3000}, .46, [[0, "r", 1, 1, 1], [1, "f", 1, 1, .6], [2, "r", 1, 1, .9], [3, "f", 1, 1, .6], [3.5, "f", 1, .5, .4]]],
                ["basspizz", {}, .48, [[0, "r", 0, 2, 1], [2, "f", 0, 2, .7]]],
                ["frame", {"soft": .3}, .44, [[0, "r", 0, 1, 1], [2, "r", 0, 1, .8]]],
            ],
            "two": [
                ["cellospic", {}, .58, [[k / 2, "r" if k in (0, 3, 6) else "f", 0, .4, [1, .5, .6, .95, .5, .6, .9, .6][k]] for k in range(8)]],
                ["frame", {"soft": .2}, .30, [[1.5, "r", 0, 1, .7], [3.5, "r", 0, 1, 1]]],
                ["chimes", {"soft": .6}, .30, [[0, "f", 1, 3, 1]], [0, 2, 4, 6, 8, 10, 12, 14]],
            ],
            "three": [
                ["timpani", {"soft": .3}, .44, [[0, "r", 0, 1, 1], [1.5, "r", 0, 1, .55], [2, "r", 0, 1, .85], [3, "r", 0, 1, .5], [3.5, "r", 0, 1, .65]]],
                ["horn", {"soft": .7, "attack": .06, "lp": 1200}, .22, [[0, "r", 1, 1.4, 1], [1.5, "f", 1, 2.3, .9]]],
                ["violins", {"soft": .5, "lp": 2000}, .26, "high"],
            ],
        },
        "room": [2.4, .26, 3000],
    },
}


def bars_of(text):
    return [b.strip() for line in text.strip().split("\n") for b in line.split("|")]


def chords_of(p):
    out = []
    for b in bars_of(p["chords"]):
        name, rest = b.split(": ", 1)
        pad, low = rest.split(" / ")
        out.append({"name": name, "pad": pad.split(), "bass": low.split()[0], "fifth": low.split()[1]})
    return out


def lead_of(p, which="lead"):
    """[bar, beat, note, beats], and it refuses a bar that is not full."""
    rows = []
    for i, b in enumerate(bars_of(p[which])):
        at = 0.0
        for tok in b.split():
            n, ln = tok.split(":")
            if n != "r":
                rows.append((i, at, n, float(ln)))
            at += float(ln)
        assert abs(at - p["beats"]) < 1e-9, (i, b, at)
    return rows


if __name__ == "__main__":
    for k, p in PIECES.items():
        c = chords_of(p)
        n = len(c)
        print(f"{k:6} {n} bars  {n * p['beats'] * 60 / p['bpm']:.1f} s", "lead %d notes" % len(lead_of(p)) if "lead" in p else "layers " + ",".join(p["layers"]))
