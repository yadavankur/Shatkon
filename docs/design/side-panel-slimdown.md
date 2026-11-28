# Shrinking the 'Report, log & settings' panel

29 Nov 2026. From Ankur's chapter 1 playtest screenshots, and the direction he agreed to. Not built yet.

## The problem

The ☰ side panel does four jobs in one long scroll:

1. The **impact report**: a card per ship that lists every destroyed part, plus "Since your last turn".
2. The full **"Earlier" log**, which repeats a lot of the same news.
3. **Display settings** ("Ships drawn as: Ships, Schematic, Models").
4. A long **parts key** and a paragraph that explains fog and sensors.

That is too much text for a moment when the player just wants to know what happened. Ankur's direction: much less writing, more pictures and graphs. If a whole ship or segment is destroyed, do not list the parts inside it. Only call out losses that matter — a turret, for example, shown by its T letter going away, or a segment vanishing. He may later delete this report code once the board shows the same thing.

## The idea (priority: 1 and 2 first)

1. **Report on the board.** Hits already flash, and a "Ship lost" banner already appears when one of yours is destroyed (playtest issue 26). Next: a lost segment greys out or vanishes, and the T disappears when a turret is lost. The board should carry the news; the panel should only summarise it.
2. **One line per ship**, for example "Kite: sensor lost, hull 73%", with a small hull bar. A destroyed ship or segment just says so — no list of the parts inside. Tapping the line opens the detail.
3. **The full log** moves behind an "Earlier rounds" link, or into a separate history view, so it is there if you want it but not in the way.
4. **Display settings** move to the main menu, out of the report panel.
5. **The parts key** becomes a tap-a-letter tooltip, shown once as a tip in chapter 1.
6. **Explainer text** (fog, sensors) shows once, then folds away.

## What we'd delete

Once the board and the one-line list do the job, these can go:

- The long per-ship cards that list every damaged or destroyed part, especially on a ship or segment that is already gone.
- The "Earlier" list sitting in the same drawer as the fresh news (the history still exists, just not here).
- The display-settings block and the always-visible key and explainer, once they have a new home.

The old report code itself can be removed later, if a playtest shows the board and the short list are enough. Until then it stays as a fallback.

## Order of work

1. Finish the board feedback (segment gone or greyed, T gone). The hit flash and the "Ship lost" banner are already in.
2. Replace the per-ship cards with the one-line list and hull bar (still in the ☰ panel, still with "Since your last turn" as a short recap).
3. Then, as tidy-ups: move the log, the display settings, the key and the explainer (items 3 to 6).

## Open questions for Ankur

- When a segment is lost, should it grey out (still there, clearly dead) or vanish from the ship?
- What does "tapping the line opens the detail" show: the current ship card, or a shorter card?
- Should "Earlier rounds" stay in the same panel behind a link, or be a separate history screen?
- Does the same slim report apply in skirmish (hot-seat or two phones), or do those players still want the longer ledger?
- When is it safe to delete the old report code: after steps 1 and 2, or only after a playtest?
