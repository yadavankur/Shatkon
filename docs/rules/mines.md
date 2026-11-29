# Mines

A mine is the cheapest weapon in Shatkon, and the most annoying to clear. All three
types are placed secretly before the game (`setup_only`), never move except the
sleeper, and friendly fire is on — your own mines can hurt your own ships.

Space, not sea: there is no water, no sonar, no seabed and no natural chokepoint.
Detection is EM and thermal, not acoustic. Mines here only have to be plausible,
not real — that they exist and work is good enough.

The numbers below come from `rules/world_v0.4.yaml`. The interactive companion to
this page — the same tables, the detection numbers plotted, and a calculator that
walks an approach down hex by hex — is [mines.html](mines.html). The Field Manual
(`docs/index.html`) covers mines in one paragraph; this page is the deep dive.

## The three types

One thing down the side, the types across the top. Read down a column for a mine's
whole character; read across a row to see exactly what the extra points buy.

| Property | Contact mine · 5 pts | Proximity (`naval_mine`) · 12 pts | Sleeper (`sleeper_mine`) · 15 pts |
| --- | --- | --- | --- |
| Cost / max per player | 5 · up to 6 | 12 · up to 4 | 15 · up to 3 |
| Signature (lower = quieter) | −6 | −8 | −10 |
| Goes off when enemy is… | on its hex (0) | within 1 hex | within 1 hex |
| Damage to the ship that trips it | 4 hits to that one segment | that segment is wrecked | 2 segments wrecked — the one that trips it plus the nearest other |
| Splash to neighbours | None (blast radius 0) | 4 hits to every other segment within 1 hex | 5 hits per segment to other ships within 1 hex |
| Shields | Hits land part by part, outer layers first | A working shield takes the blow instead — shield dies, segment takes 4 hits | Ignores shields entirely |
| Movement | Never moves | Never moves | Creeps 1 hex at the end of each flight phase toward an enemy it senses within 3 hexes — it prefers the largest ship |
| Lasers passing over it | Stops the beam — a shot at something behind it hits the mine first | Stops the beam | Beams pass over — only a shot aimed at the sleeper itself can kill it |
| Found by an active scan | Anywhere in the scan's clear ring | Anywhere in the scan's clear ring | Only within 2 hexes of the scanning ship — and never even as a faint contact beyond that |
| Telltale | None | None | If it creeps and doesn't go off, the ship it's hunting gets a faint contact — something small is out there |

## Will you see it in time? Passive detection

One rule runs all of this:

> you see it if distance ≤ your sensor + its signature

Mine signatures are negative, so they subtract from your sensor. A standard ship
(core 2 + one sensor part = sensor 4) gets 4 − 6, 4 − 8, 4 − 10 — all below zero,
so it sees none of them, ever, passively. Sensor = core 2, +2 per sensor part.
Sensor 12 is the Dowser, the minesweeper on The Minefield.

| Your sensor | Contact (−6) | Proximity (−8) | Sleeper (−10) |
| --- | --- | --- | --- |
| 4 | — | — | — |
| 6 | 0 | — | — |
| 8 | 2 | 0 | — |
| 10 | 4 | 2 | 0 |
| 12 | 6 | 4 | 2 |

Ranges are in hexes — how close the mine must be before it simply appears.
"—" means it never shows up passively at that sensor strength. A range of 0 or 1
is the cruel case: by the time the mine appears, you're already inside its
trigger — seeing it and setting it off happen together. Only the contact mine
forgives this, since you must actually step onto it.

A nebula makes it worse: inside one you take a −3 sensor penalty and the mine
gets −2 signature. Even the Dowser is blind in a nebula.

Targets just beyond detection range show as fuzzy contacts — but a mine is too
quiet for that. For mines it's this table or nothing.

## What an active scan buys you — and what it costs

A scan ignores signatures: everything inside its clear ring is fully revealed,
and the wider faint ring gives fuzzy contacts. The catch is in the rows below —
the ring grows the further forward you are, the clear ring can never exceed your
sensor + 2, and the sleeper ignores almost all of it.

A scan costs 1 command point, once per ship per turn, and only on a turn that
ship has moved.

| Where you scan from | Clear ring | Faint ring | Contact mine | Proximity mine | Sleeper mine |
| --- | --- | --- | --- | --- | --- |
| Near home | 2 hexes | 4 hexes | Revealed ≤ 2 | Revealed ≤ 2 | Revealed ≤ 2 |
| Mid-field (2 rows past your home zone) | 4 hexes | 7 hexes | Revealed ≤ 4 | Revealed ≤ 4 | Still only ≤ 2 |
| Centre line and beyond | 6 hexes | 10 hexes | Revealed ≤ 6 | Revealed ≤ 6 | Still only ≤ 2 |

The sleeper exception is the whole design: its `scan_resist: 2` means no scan,
from anywhere, at any strength, shows it beyond 2 hexes — not even as a faint
contact. Scanning harder doesn't help; only the Dowser's passive sensor 12
(2 hexes) or getting close does.

Scanning lights you up. A scan adds flare: +2 to your signature until the end
of the next round — every enemy sees you from 2 hexes further away. That's the
space version of the old sonar truth: the ping gives you away further than it
reaches. In Shatkon numbers, a centre-line scan reaches 6 hexes but the flare
is only +2, so the game is kinder here than physics would be.

Faint ring ≠ found. Contact and proximity mines in the faint ring show only as
a fuzzy contact — roughly there, inside a circle 2 hexes across. The sleeper
doesn't even give you that.

A revealed mine stays revealed until the end of the next round. The computer
opponent, once it knows mines exist, scans with its lead ship every turn in
mine ground and steers a hex clear of every mine it has seen — two hexes clear
of proximity and sleeper mines.

## Lasers over mines — the open call

Today `damage.beams_pass_mines` is `false`, and only the sleeper has
per-munition `beams_pass: true`. So a laser aimed at something behind a contact
or proximity mine stops on the mine first — and a shot aimed at the mine itself
destroys it. A shot aimed at a sleeper flies over it; only a shot aimed at the
sleeper itself can kill it.

Whether contact and proximity mines should also let beams pass — or whether
lasers should fly over all mines — is Ankur's call, still open. The two
readings are different weapons: per-munition `beams_pass` means only a shot
aimed at the mine destroys it; global `beams_pass_mines: true` means lasers fly
over mines even when aimed, and mines become laser-proof. Chapter 2's world
overrides already set `beams_pass_mines: true` for that chapter.

A scan revealing a mine is correct and needs no fix: a real active scan finds
the mine and reveals the scanner. The sleeper's `scan_resist: 2` is intended —
a deep, buried mine, found only by a scan within 2 hexes.

## When it goes off: damage by ship size

Rows are the ship that trips it, columns are the mine. A segment is wrecked
when its parts are gone; a ship dies when its core's segment is wrecked or
nothing but engines and the core still work. The sleeper takes the core's
segment last, so big ships survive it — smaller ones don't.

| Ship that trips it | Contact (4 hits, 1 segment) | Proximity (wrecks 1 + splash) | Sleeper (wrecks 2, no shields) |
| --- | --- | --- | --- |
| 1 segment — skiff, courier | Usually fatal: 4 hits strip a lone segment's parts — a typical skiff has only 3 working parts there | Dead: its only segment is wrecked outright | Dead: wrecks 2 segments; it only has 1 |
| 2 segments — gunboat | Crippled: one segment takes 4 hits; the other is untouched | Usually fatal: one segment wrecked, the other takes 4 splash hits on top | Dead: both segments wrecked |
| 3 segments — scout, sniper | Survives, hurt: one segment badly damaged | Survives, mauled: one wrecked, neighbours splashed with 4 hits each | Survives on 1 segment: two of three wrecked — what's left decides if it still fights |
| 4 segments — Dowser, corvette | Survives: one segment damaged | Survives, mauled: one wrecked plus splash | Survives on 2 segments: half the ship gone in one blast |
| 7 segments — flagship | A scratch, relatively: 4 hits in one of seven segments | Survives: loses a segment and takes splash | Survives, back broken: loses 2 of 7 segments — and it was aiming for the flagship: the sleeper prefers the largest ship in range |

Outcomes marked "usually" depend on which parts the hits land on — hits destroy
a random working part among the lowest layer. The wreck results don't depend on
luck at all.

## The cost exchange — why mines are supposed to be a pain

What you pay per mine, against a standard fleet budget of 200. Clearing one
costs more than laying one: a scan (1 command point) to find it, a shot
(1 command point) to kill it — if you have a ship that can see it at all.

| Mine | Cost | Max | Full allowance |
| --- | --- | --- | --- |
| Contact | 5 | 6 | 30 |
| Proximity | 12 | 4 | 48 |
| Sleeper | 15 | 3 | 45 |
| **Total** | | | **123 / 200** |

Full allowance = maxing every cap at once: 6×5 + 4×12 + 3×15 = 123 of a
200-point budget — over half a fleet, spent before the game starts, on things
the other side cannot see.

## Putting it together: The Minefield

Board `02_minefield` is where all of this bites at once. The computer sits
behind this field on the north-west edge; you come from the south-east with the
Dowser (sensor 12) in your fleet. There is exactly one clean lane, hugging the
south-west edge — the Dowser finds it, a scan finds it, or your hull does.

| Mine | Count on the board | Points | Dowser sees it from | A sensor-4 ship sees it from |
| --- | --- | --- | --- | --- |
| Sleeper | 3 | 45 | 2 hexes | never |
| Proximity | 4 | 48 | 4 hexes | never |
| Contact | 4 | 20 | 6 hexes | never |
| **Total** | **11 mines** | **113 pts** | **At the start, you can see 0 of the 11** | |

The Dowser's catch: it carries 5 sensor parts and 3 engines across 4 segments,
so it makes about 3 hexes every 4 turns. The one ship that can find the mines
is slow — and in a nebula (there are two on this board) its sensor drops like
everyone else's.

## How to read all this — four quick tips

1. **Start with your ship, not the mine.** Find your sensor strength in the
   left-hand column of the detection table and read across that row. A dash
   means that mine will never show up on its own, however long you wait.
2. **Seeing it is not the same as being safe.** If the number in the cell is
   no bigger than the mine's trigger distance, you spot it at the same moment
   it goes off. What you want is a gap between the two — room to stop and
   shoot.
3. **Scan when the table says you're blind and you have to cross the ground
   anyway.** A scan finds contact and proximity mines anywhere in its clear
   ring, but it lights you up for everyone watching — so scan, look, and move.
   Don't drift about lit up.
4. **Treat the sleeper as a different animal.** It doesn't sit and wait: it
   creeps toward the biggest ship nearby, ignores shields, and shrugs off
   scans beyond point-blank range. If something small gives you a faint
   contact near your flagship, back away first and ask questions later.

## Sources

- `rules/world_v0.4.yaml` — mine stats, detection, scan tiers, flare.
- `rules/boards/02_minefield.yaml` — the field above.
- `docs/design/scanning-and-defence.md` — scanning variants and the numbers
  behind the detection tables.
- The Field Manual (`docs/index.html`) — mines in one paragraph under
  "Missiles, drones, mines"; this page is the deep dive.
- [mines.html](mines.html) — the interactive companion: the same tables,
  the detection numbers plotted, and a calculator that walks an approach
  down hex by hex.
