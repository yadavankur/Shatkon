// Desktop keyboard controls: the picking logic in ui/keys.js (ship order, arrow moves, target order, cycling).
import test from 'node:test';
import assert from 'node:assert/strict';
import { screen, arrowOffset, pickMove, hexDist, shipsLeftToRight, targetsLeftToRight, cycleIndex } from '../ui/keys.js';

const ship = (id, cells) => ({ id, cells });

test('arrow keys: up and down are two rows (a pointy-topped hex has no hex straight above it); left/right are the up diagonals', () => {
  for (const FL of [1, -1]) {
    const up = screen(arrowOffset('ArrowUp', false, FL), FL), down = screen(arrowOffset('ArrowDown', false, FL), FL);
    assert.ok(up[0] === 0); assert.ok(up[1] < 0, 'up goes up the screen');
    assert.ok(down[0] === 0); assert.ok(down[1] > 0, 'down goes down the screen');
    const l = screen(arrowOffset('ArrowLeft', false, FL), FL), r = screen(arrowOffset('ArrowRight', false, FL), FL);
    assert.ok(l[0] < 0 && l[1] < 0, 'left is up-left');
    assert.ok(r[0] > 0 && r[1] < 0, 'right is up-right');
    const sl = screen(arrowOffset('ArrowLeft', true, FL), FL), sr = screen(arrowOffset('ArrowRight', true, FL), FL);
    assert.ok(sl[0] < 0 && sl[1] === 0 && sr[0] > 0 && sr[1] === 0, 'Shift gives the sideways steps');
  }
  assert.equal(arrowOffset('x', false, 1), null);
});

test('pickMove finds the legal move that lands on the asked hex, and null when it is not legal', () => {
  const reach = [{ at: [1, 5], path: [2] }, { at: [2, 4], path: [1, 2] }];
  assert.deepEqual(pickMove(reach, [1, 6], arrowOffset('ArrowLeft', false, 1)).path, [2]);   // [1,6] + [0,-1]
  assert.deepEqual(pickMove(reach, [1, 6], arrowOffset('ArrowUp', false, 1)).path, [1, 2]);   // [1,6] + [1,-2]
  assert.equal(pickMove(reach, [1, 6], arrowOffset('ArrowRight', false, 1)), null);
  assert.equal(pickMove(reach, [1, 6], null), null);
  // a two-row step that only exists as a four-hex detour round something is refused
  assert.equal(pickMove([{ at: [2, 4], path: [1, 2, 2, 1] }], [1, 6], arrowOffset('ArrowUp', false, 1)), null);
  assert.equal(hexDist([1, -2]), 2);
});

test('ships go left to right as drawn, on either side of a flipped board', () => {
  const a = ship('a', [[0, 0]]), b = ship('b', [[3, 0]]), c = ship('c', [[1, 2], [2, 2]]);   // screen x: 0, 3, 2.5
  assert.deepEqual(shipsLeftToRight([b, c, a], 1).map((x) => x.id), ['a', 'c', 'b']);
  assert.deepEqual(shipsLeftToRight([b, c, a], -1).map((x) => x.id), ['b', 'c', 'a']);   // the board is turned round
});

test('targets go left to right, then top to bottom', () => {
  const t = [{ at: [2, 0] }, { at: [0, 0] }, { at: [0, 0 + 2] }, { at: [-1, 2] }];   // x: 2, 0, 1, 0 (the last two tie: top first)
  assert.deepEqual(targetsLeftToRight(t, 1).map((x) => x.at.join()), ['0,0', '-1,2', '0,2', '2,0']);
});

test('cycling: W goes on, Q goes back, both wrap; with nothing chosen W takes the first and Q the last', () => {
  assert.equal(cycleIndex(3, -1, 1), 0);
  assert.equal(cycleIndex(3, -1, -1), 2);
  assert.equal(cycleIndex(3, 2, 1), 0);
  assert.equal(cycleIndex(3, 0, -1), 2);
  assert.equal(cycleIndex(3, 1, 1), 2);
  assert.equal(cycleIndex(0, -1, 1), -1);
});
