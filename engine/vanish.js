// Wrecked segments vanish (Ankur, 29 Nov 2026; docs/design/side-panel-slimdown.md, answer 1).
// A wrecked segment stays on the board, greyed, for one move, so both sides can see what happened.
// Then it is gone and its hexes are free space again, because a dead segment that stays forever blocks
// the board. The one exception: a wrecked segment that is the only link between two others stays
// (greyed, keeping its hex), so a ship never splits. If a later loss makes it an end, it goes then.
//
//   turn-based: counted at the start of the owner's turns. Wrecked any time before its owner's next
//               turn, it is grey for that whole turn and gone at the start of the one after.
//   rapid:      counted at the end of each tick. Grey for the next 3 ticks, gone after that.
//
// Switch `wreck_vanish` (engine/switches.js; on in the master list). A game saved before this rule
// has no such switch and keeps its wrecks. The vanished segment's outline is kept in ship.lostSegs,
// so the ship card can draw the "devastated hull".

import { add, key, connected } from './hex.js';
import { emit } from './state.js';
import { visibleTo, refreshSight } from './detect.js';
import { sw } from './switches.js';

const RAPID_TICKS = 3;   // rapid: ticks a wreck stays grey before it goes

export const vanishOn = (rules) => sw(rules, 'wreck_vanish') === true;

// Called when a segment is wrecked: start its count.
export function markWreck(state, sg) {
  if (vanishOn(state.rules) && sg.wreckAge === undefined) sg.wreckAge = 0;
}

// Count one step for these ships' wrecks, then remove those that are due and are not a link.
// Returns true if anything vanished.
function age(state, ships, due) {
  let any = false;
  for (const x of ships) {
    if (x.dead) continue;
    for (const sg of x.segs) if (sg.wrecked && sg.wreckAge !== undefined) sg.wreckAge++;
    // remove one at a time: each removal can turn a link into an end
    for (let more = true; more;) {
      more = false;
      for (let i = 0; i < x.segs.length; i++) {
        const sg = x.segs[i];
        if (!sg.wrecked || sg.wreckAge === undefined || sg.wreckAge < due || x.segs.length < 2) continue;
        const rest = x.segs.filter((_, j) => j !== i).map((g) => g.off);
        if (!connected(rest)) continue;          // the only link between two others: it stays
        vanish(state, x, i);
        any = more = true;
        break;
      }
    }
  }
  if (any) refreshSight(state);
  return any;
}

function vanish(state, x, i) {
  const sg = x.segs[i], at = add(x.pos, sg.off);
  x.segs.splice(i, 1);
  (x.lostSegs = x.lostSegs || []).push({ off: sg.off.slice() });
  // scans are kept per segment position: shift them with the segments
  for (const pl of state.players) {
    const intel = pl.intel && pl.intel[x.id];
    if (!intel) continue;
    const next = {};
    for (const [k, v] of Object.entries(intel)) { const j = Number(k); if (j < i) next[j] = v; else if (j > i) next[j - 1] = v; }
    pl.intel[x.id] = next;
  }
  const who = state.players.map((_, q) => q).filter((q) => q === x.owner || visibleTo(state, q).has(x.id));
  emit(state, { t: 'vanish', ship: x.id, at, left: x.segs.length }, who);
}

// Turn-based: at the start of side p's turn.
export function vanishAtTurnStart(state, p) {
  if (!vanishOn(state.rules)) return false;
  return age(state, state.ships.filter((x) => x.owner === p && x.segs), 2);
}
// Rapid: at the end of every tick, for every side.
export function vanishAfterTick(state) {
  if (!vanishOn(state.rules)) return false;
  return age(state, state.ships.filter((x) => x.segs), RAPID_TICKS + 1);
}
