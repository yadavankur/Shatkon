// One-line impact report (side-panel step 2, Ankur 29 Nov): one line per ship, only losses that
// matter, and no part list when a ship or a whole segment is gone. The old per-event cards stay
// behind the + on the short card.
import { pretty, shipNamer } from './words.js';

// What the one-line report calls out. Shields and armour stay in the expanded view.
const MATTERS = { laser: 'turret', laser_up: 'turret', sensor: 'sensor', engine: 'engine', launcher: 'launcher', core: 'core' };

export function matterLosses(lost) {
  const out = [], seen = new Set();
  for (const s of lost || []) {
    if (/segment wrecked/.test(s)) continue;
    const name = s.replace(/ (damaged|down|destroyed)$/, '');
    const verb = (s.match(/ (damaged|down|destroyed)$/) || [])[1];
    if (verb === 'damaged') continue;          // a dent is not a loss that matters on the one line
    const label = MATTERS[name];
    if (!label || seen.has(label)) continue;
    seen.add(label);
    out.push(label + ' lost');
  }
  return out;
}

// Whether the viewer has a real hull readout for this ship (own ships, or an enemy scanned to tier 3).
function hullKnown(viewShip, mine) {
  if (mine) return true;
  if (!viewShip) return false;
  if (viewShip.mine || viewShip.hull != null || viewShip.tier >= 3) return true;
  return !!(viewShip.segs && viewShip.segs.some((sg) => sg.parts));
}

export function summarizeShip(game, rows, shipId, viewShip) {
  const nm = shipNamer(game)(shipId);
  const sh = game && game.ships ? game.ships.find((z) => z.id === shipId) : null;
  const mine = rows.some((r) => r.t === 'damage');
  const last = rows[rows.length - 1] || {};
  const known = hullKnown(viewShip, mine);
  const hull = known ? (last.hull != null ? last.hull : viewShip && viewShip.hull != null ? viewShip.hull : sh && sh.hull != null ? sh.hull : null) : null;
  const wreckedSegs = [...new Set(rows.filter((r) => r.wrecked || (r.lost || []).some((s) => /segment wrecked/.test(s))).map((r) => r.seg))];
  const dead = !!(sh && sh.dead) || (known && hull === 0);
  if (dead) return { ship: shipId, name: nm, mine, dead: true, hull: null, hullUnknown: false, losses: [], wreckedSegs, line: nm + ' was destroyed', blurb: nm + ' was destroyed.' };
  const losses = [];
  for (const r of rows) {
    if (r.wrecked || (r.lost || []).some((s) => /segment wrecked/.test(s))) {
      const label = 'section ' + (r.seg + 1) + ' wrecked';
      if (!losses.includes(label)) losses.push(label);
      continue;                                // do not list parts inside a wrecked section
    }
    for (const m of matterLosses(r.lost)) if (!losses.includes(m)) losses.push(m);
  }
  const bits = losses.length ? losses.join(', ') : null;
  const hullBit = !known ? 'hull unknown' : hull != null ? 'hull ' + hull + '%' : null;
  const line = bits && hullBit ? nm + ': ' + bits + ', ' + hullBit : bits ? nm + ': ' + bits : hullBit ? nm + ': ' + hullBit : nm + ': hit';
  const blurb = rows.map((r) => (r.hits ? r.hits + ' hit' + (r.hits === 1 ? '' : 's') : 'a hit') + (r.cause ? ' from a ' + String(r.cause).replace(/_/g, ' ') : '') + ' on section ' + (r.seg + 1)).join('; ');
  return { ship: shipId, name: nm, mine, dead: false, hull, hullUnknown: !known, losses, wreckedSegs, line, blurb };
}

export function reportLines(game, report, view) {
  const order = [], by = new Map();
  for (const r of report || []) { if (!by.has(r.ship)) { order.push(r.ship); by.set(r.ship, []); } by.get(r.ship).push(r); }
  return order.map((id) => summarizeShip(game, by.get(id), id, view && view.ships && view.ships.find((s) => s.id === id)));
}
