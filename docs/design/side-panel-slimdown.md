# Shrinking the 'Report, log & settings' panel

29 Nov 2026. From Ankur's chapter 1 playtest screenshots, and the direction he agreed to. Updated the same day after Claude's review and Ankur's answers. Not built yet.

## The problem

The ☰ side panel does four jobs in one long scroll:

1. The **impact report**: a card per ship that lists every destroyed part, plus "Since your last turn".
2. The full **"Earlier" log**, which repeats a lot of the same news.
3. **Display settings** ("Ships drawn as: Ships, Schematic, Models").
4. A long **parts key** and a paragraph that explains fog and sensors.

That is too much text for a moment when the player just wants to know what happened. Ankur's direction: much less writing, more pictures and graphs. If a whole ship or segment is destroyed, do not list the parts inside it. Only call out losses that matter — a turret, for example, shown by its T letter going away, or a segment vanishing. He may later delete this report code once the board shows the same thing.

## The idea (priority: 1 and 2 first)

1. **Report on the board.** Hits already flash. Wrecked segments already grey out: they are drawn dark, with a dashed outline and cracks. A "Ship lost" banner already appears when one of yours is destroyed (the board banner from #90). New work: the red T marks today show only on enemy ships you have scanned, never on your own, so T marks on the player's ships have to be added first; then the T can disappear when a turret is lost. The later look of a segment (grey for one move, then gone) is below, under Ankur's answers. The board should carry the news; the panel should only summarise it.
2. **One line per ship**, for example "Kite: sensor lost, hull 73%", with a small hull bar. A destroyed ship or segment just says so — no list of the parts inside. Tapping the line opens a shorter card, with a + in the corner that expands it into the full view.
3. **The full log** moves to a separate history screen, so it is there if you want it but not in the way.
4. **Display settings** move to the main menu, out of the report panel.
5. **The parts key** becomes a tap-a-letter tooltip, shown once as a tip in chapter 1.
6. **Explainer text** (fog, sensors) shows once, then folds away.

## What we'd delete

Once the board and the one-line list do the job, these can go:

- The long per-ship cards that list every damaged or destroyed part, especially on a ship or segment that is already gone.
- The "Earlier" list sitting in the same drawer as the fresh news (the history still exists, on its own screen).
- The display-settings block and the always-visible key and explainer, once they have a new home.

The old report code itself is deleted after a playtest of steps 1 and 2, in its own PR. Until then it stays as a fallback.

## Order of work

1. Board feedback. Already in: hit flashes, wrecked segments greyed out (dark, dashed outline, cracks), and #90's "Ship lost" banner. New work: T marks on the player's own ships, then the T disappearing when a turret is lost; and the look of a segment that stays grey for one move and then vanishes, with a faint "devastated hull" on the card. Freeing the hexes after it vanishes is engine work (Claude's). Grok does the board and card look.
2. Replace the per-ship cards with the one-line list and hull bar (still in the ☰ panel, still with "Since your last turn" as a short recap). The line opens a shorter card, with a + that expands to the full view. The same slim report is used in 1v1 (same phone or two phones).
3. Then, as tidy-ups: move the log to its own screen, and move the display settings, the key and the explainer (items 3 to 6).
4. After Ankur playtests steps 1 and 2, delete the old report code in its own PR.

## Ankur's answers (29 Nov)

1. **A lost segment greys out (as today) for one move, then vanishes, and its hexes are free again.** "For one move, not one tick": in turn-based games that means until that side's next move; in rapid games, about three ticks. His reason: a dead segment that stays forever blocks space. When you tap the ship afterwards, the card should still show that a segment used to be there (a "devastated hull"), for example a faint outline.
   - Exception (29 Nov, 11:59): if that segment is the only link between two others, it does not vanish. It stays greyed (wrecked) and keeps its hex, and the ship never splits. End segments still grey out for one move, then vanish. Ankur: "I guess middle stays grey."
   - Freeing the hexes of a segment that does vanish is the engine side (Claude's): it changes movement, collisions and occupancy. Grok does the board and card look.
   - **Built (29 Nov, build #92):** `engine/vanish.js`, switch `wreck_vanish`. The view gives `segs[].wreckAge` and `lost` (the vanished outline); details are in `handoff/to-gamedev.md`.
2. **The one-line summary opens a shorter card**, with a + in the corner (like today's) that expands it into the full view.
3. **The full history moves to a separate screen**, not behind a link in the same panel.
4. **1v1 games (same phone, two phones) get the same slim report.** No separate long ledger.
5. **Delete the old report code after a playtest** of the new board feedback and slim list. Build steps 1 and 2, Ankur playtests, then the old code goes in its own PR.

— Grok
