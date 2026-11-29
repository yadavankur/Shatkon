// Board and card look for wrecked / vanished segments, and a held segment number after a vanish.
import test from 'node:test';
import assert from 'node:assert/strict';
import { wreckFading, hullPieces, turretMarks, retargetHeld } from '../ui/wreck-look.js';

const ship = (segs, extra = {}) => ({ segs, ...extra });
const sg = (off, wrecked = false, wreckAge, parts = []) => ({ off, wrecked, wreckAge, parts });
const laser = { t: 'laser', hp: 1, max: 1 }, deadLaser = { t: 'laser', hp: 0, max: 1 }, engine = { t: 'engine', hp: 1, max: 1 };

test('a wreck fades only on its last beat, and only if it is not a linking middle segment', () => {
  const line = ship([sg([0, 0]), sg([1, 0], true, 1), sg([2, 0])]); // middle is the only link
  assert.equal(wreckFading(line, 1, false), false);
  const end = ship([sg([0, 0]), sg([1, 0], true, 1)]);
  assert.equal(wreckFading(end, 1, false), true);
  assert.equal(wreckFading(ship([sg([0, 0]), sg([1, 0], true, 0)]), 1, false), false, 'just wrecked: still solid grey');
  const rapid = ship([sg([0, 0]), sg([1, 0], true, 3)]);
  assert.equal(wreckFading(rapid, 1, true), true);
  assert.equal(wreckFading(ship([sg([0, 0]), sg([1, 0], true, 2)]), 1, true), false);
});

test('hullPieces lists live and wrecked segments, then vanished offsets for the devastated outline', () => {
  const x = ship([sg([0, 0]), sg([1, 0], true, 0)], { lost: [[2, 0]] });
  assert.deepEqual(hullPieces(x), [
    { off: [0, 0], kind: 'live', wreckAge: undefined },
    { off: [1, 0], kind: 'wreck', wreckAge: 0 },
    { off: [2, 0], kind: 'lost' },
  ]);
});

test('T marks appear on the player\'s own turret segments and drop when the turret is wrecked', () => {
  const own = ship([sg([0, 0], false, undefined, [engine]), sg([1, 0], false, undefined, [laser])], { mine: true });
  assert.deepEqual(turretMarks(own).map((m) => [m.letter, m.style, m.off]), [['T', 'own', [1, 0]]]);
  own.segs[1].wrecked = true;
  assert.deepEqual(turretMarks(own), []);
  const enemy = ship([sg([0, 0], false, undefined, [laser])], { mine: false });
  assert.equal(turretMarks(enemy)[0].style, 'enemy');
  assert.equal(turretMarks(enemy)[0].letter, 'T');
  const noScan = ship([sg([0, 0])], { mine: false }); // parts unknown
  assert.deepEqual(turretMarks(noScan), []);
});

test('a held shot is found again by offset after a vanish shifts the segment numbers', () => {
  const before = ship([sg([0, 0]), sg([1, 0], false, undefined, [laser]), sg([2, 0])]);
  const held = retargetHeld(before, { type: 'fire', ship: '1a', seg: 1, part: 'laser' });
  assert.deepEqual(held.off, [1, 0]);
  const after = ship([sg([0, 0]), sg([1, 0], false, undefined, [laser])]); // segment 0 stayed, old 1 is now still 1; imagine old 0 vanished? better: first seg vanished
  const shifted = ship([sg([1, 0], false, undefined, [laser]), sg([2, 0])]);
  const again = retargetHeld(shifted, held);
  assert.equal(again.seg, 0);
  assert.equal(retargetHeld(shifted, { type: 'fire', seg: 0, off: [0, 0] }), null);
});
