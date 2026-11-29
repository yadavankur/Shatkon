// Board and card look for wrecked and vanished segments (Ankur's answer 1, 29 Nov).
// The engine (engine/vanish.js) owns the rule; this file only decides how it is drawn
// and how a held segment number is found again after a vanish shifts the list.
import { connected } from '../engine/hex.js';

const same = (a, b) => !!(a && b && a[0] === b[0] && a[1] === b[1]);

// A wreck fades on its last beat, only if it is about to vanish (a linking middle segment stays grey, no fade).
export function wreckFading(ship, i, rapid) {
  const sg = ship && ship.segs && ship.segs[i];
  if (!sg || !sg.wrecked || sg.wreckAge == null) return false;
  const due = rapid ? 4 : 2;
  if (sg.wreckAge < due - 1) return false;
  if (ship.segs.length < 2) return false;
  return connected(ship.segs.filter((_, j) => j !== i).map((g) => g.off));
}

// Live, still-grey wrecks, and vanished offsets for the devastated-hull outline (relative to pos).
export function hullPieces(ship) {
  const out = [];
  for (const sg of ship.segs || []) out.push({ off: sg.off, kind: sg.wrecked ? 'wreck' : 'live', wreckAge: sg.wreckAge });
  for (const off of ship.lost || []) out.push({ off, kind: 'lost' });
  return out;
}

// T marks: on a scanned enemy (red: T for a working turret, else E for a working engine)
// and on the player's own ships (in that side's colours: T only, gone when the turret is wrecked or has vanished).
export function turretMarks(ship) {
  const live = (ps, t) => !!ps && ps.some((q) => (q.t === t || q.t === t + '_up') && q.hp > 0);
  const known = (ship.segs || []).some((sg) => sg.parts);
  if (!known) return [];
  const turret = (ship.segs || []).map((sg) => !sg.wrecked && live(sg.parts, 'laser'));
  const letter = ship.mine ? 'T' : turret.some(Boolean) ? 'T' : 'E';
  const marks = [];
  (ship.segs || []).forEach((sg, j) => {
    if (!sg || sg.wrecked || !(letter === 'T' ? turret[j] : live(sg.parts, 'engine'))) return;
    marks.push({ i: j, off: sg.off, letter, style: ship.mine ? 'own' : 'enemy' });
  });
  return marks;
}

// A held shot or selected part stores a segment number. After a vanish those numbers shift:
// prefer the stored offset; if that hex is gone, drop the hold.
export function retargetHeld(ship, held) {
  if (!held || held.seg == null || !ship || !ship.segs) return held;
  if (held.off) {
    const i = ship.segs.findIndex((sg) => same(sg.off, held.off) && !sg.wrecked);
    if (i < 0) return null;
    return { ...held, seg: i };
  }
  const sg = ship.segs[held.seg];
  return sg ? { ...held, off: sg.off.slice() } : null;
}
