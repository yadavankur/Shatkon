// Wrecked segments vanish (engine/vanish.js): grey for one move (rapid: 3 ticks), then gone and the
// hexes are free. A wrecked segment that is the only link between two others stays, and a ship never splits.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import * as E from '../engine/index.js';
import { applyHits } from '../engine/damage.js';
import { computerMove } from '../engine/ai.js';
import { occupancy } from '../engine/state.js';
import { connected, key, add } from '../engine/hex.js';
import { loadBoard } from '../tools/boards.mjs';

const { rules } = loadBoard('07_beacon_hill');
const isCore = (sg) => sg.parts.some((p) => rules.parts[p.t].required);
// a ship with an end segment that isn't the core
function endSeg(g, owner) {
  for (const x of g.ships.filter((s) => s.owner === owner && s.segs.length >= 2)) {
    for (let i = 0; i < x.segs.length; i++) {
      if (isCore(x.segs[i])) continue;
      if (connected(x.segs.filter((_, j) => j !== i).map((s) => s.off))) return { x, i };
    }
  }
  return null;
}
const endTurn = (g) => E.apply(g, { type: 'end' });
// end turns until it is side p's turn again (its next move starts)
const toNextTurnOf = (g, p) => { do g = endTurn(g); while (g.order[g.turn] !== p && g.phase === 'play'); return g; };

test('turn-based: grey for the owner\'s next whole move, gone at the start of the one after, hexes free', () => {
  let g = E.start(rules, 3);
  const owner = 1 - g.order[g.turn];               // wrecked during the other side's turn
  const { x, i } = endSeg(g, owner);
  const off = x.segs[i].off.slice(), cell = key(add(x.pos, off)), n = x.segs.length;
  g = structuredClone(g); g.rules = rules;
  const ship = g.ships.find((s) => s.id === x.id);
  applyHits(g, ship, i, 99, 'test');
  assert.equal(ship.segs[i].wrecked, true);
  assert.equal(ship.segs[i].wreckAge, 0);
  g = toNextTurnOf(g, owner);                       // the owner's next move: still there, grey
  let s = g.ships.find((y) => y.id === x.id);
  assert.equal(s.segs.length, n, 'still there during the owner\'s next move');
  assert.ok(occupancy(g).has(cell), 'its hex is still taken');
  g = toNextTurnOf(g, owner);                       // the move after: gone
  s = g.ships.find((y) => y.id === x.id);
  assert.equal(s.segs.length, n - 1, 'gone');
  assert.ok(!occupancy(g).has(cell), 'its hex is free');
  assert.deepEqual(s.lostSegs, [{ off }], 'the outline is kept for the "devastated hull"');
  const ev = g.events.filter((e) => e.t === 'vanish');
  assert.equal(ev.length, 1);
  assert.ok(ev[0].seenBy.includes(owner), 'the owner is told');
  assert.ok(E.view(g, owner).ships.find((y) => y.id === x.id).lost, 'the view carries the outline');
});

test('a wrecked segment that links two others stays; once it is an end, it goes too', () => {
  let g = E.start(rules, 3);
  const owner = g.order[g.turn];
  g = structuredClone(g); g.rules = rules;
  // reshape a 4-segment ship into a straight line: core at one end, then A, B, C
  const ship = g.ships.find((s) => s.owner === owner && s.segs.length >= 4);
  ship.segs = ship.segs.slice(0, 4);
  const coreAt = ship.segs.findIndex(isCore);
  if (coreAt > 0) [ship.segs[0], ship.segs[coreAt]] = [ship.segs[coreAt], ship.segs[0]];
  ship.segs.forEach((sg, j) => { sg.off = [j, 0]; });
  // wreck B (index 2), the only link between A and C
  applyHits(g, ship, 2, 99, 'test');
  for (let k = 0; k < 4; k++) g = toNextTurnOf(g, owner);
  let s = g.ships.find((y) => y.id === ship.id);
  assert.equal(s.segs.length, 4, 'the link never vanishes');
  assert.ok(s.segs[2].wrecked);
  // now wreck C (the far end): C goes after its move, then B is an end and has been grey long enough, so it goes too
  applyHits(g, s, 3, 99, 'test');
  g = toNextTurnOf(g, owner);
  g = toNextTurnOf(g, owner);
  s = g.ships.find((y) => y.id === ship.id);
  assert.equal(s.segs.length, 2, 'C, then B, are gone: core and A remain');
  assert.ok(connected(s.segs.map((sg) => sg.off)), 'still one piece');
});

test('scan results shift with the segments, so the enemy\'s readout still matches', () => {
  let g = E.start(rules, 3);
  const owner = 1 - g.order[g.turn], enemy = 1 - owner;
  const { x, i } = endSeg(g, owner);
  g = structuredClone(g); g.rules = rules;
  const ship = g.ships.find((s) => s.id === x.id);
  // the enemy holds a scan of every segment
  g.players[enemy].intel[ship.id] = Object.fromEntries(ship.segs.map((sg, j) => [j, { round: 1, wrecked: false, parts: sg.parts.map((p) => ({ t: p.t, hp: p.hp })), tag: j }]));
  applyHits(g, ship, i, 99, 'test');
  g = toNextTurnOf(g, owner); g = toNextTurnOf(g, owner);
  const s = g.ships.find((y) => y.id === x.id), intel = g.players[enemy].intel[x.id];
  assert.equal(Object.keys(intel).length, s.segs.length);
  s.segs.forEach((sg, j) => assert.deepEqual(intel[j].parts.map((p) => p.t), sg.parts.map((p) => p.t), 'segment ' + j));
});

test('switch off (or a game saved before the rule): wrecks stay forever', () => {
  for (const R of [{ ...rules, switchBoard: { wreck_vanish: false } }, { ...rules, switchDefaults: {}, modes: {} }]) {
    let g = E.start(R, 3);
    const owner = 1 - g.order[g.turn];
    const { x, i } = endSeg(g, owner);
    g = structuredClone(g); g.rules = R;
    const ship = g.ships.find((s) => s.id === x.id), n = ship.segs.length;
    applyHits(g, ship, i, 99, 'test');
    assert.equal(ship.segs[i].wreckAge, undefined);
    for (let k = 0; k < 4; k++) g = toNextTurnOf(g, owner);
    assert.equal(g.ships.find((y) => y.id === x.id).segs.length, n);
  }
});

test('computer v computer games with vanishing still finish, and the battle log replays exactly', () => {
  let any = 0;
  for (const seed of [2, 5, 8]) {
    let g = E.start(rules, seed);
    for (let k = 0; k < 2000 && g.phase === 'play'; k++) {
      const a = computerMove(g, g.order[g.turn]);
      const r = E.attempt(g, a || { type: 'end' }); g = r.ok ? r.state : endTurn(g);
    }
    assert.equal(g.phase, 'over');
    any += g.ships.reduce((n, s) => n + (s.lostSegs ? s.lostSegs.length : 0), 0);
    const log = E.battleLog(g, { seat: 'cpu' });
    assert.equal(E.hashState(E.replayLog(log)), E.hashState(g), 'seed ' + seed + ' replays');
  }
  assert.ok(any > 0, 'segments did vanish in these games (' + any + ')');
});

test('rapid: grey for the next 3 ticks, gone after the third', () => {
  const YAML = vm.runInThisContext(fs.readFileSync('lib/yaml.min.js', 'utf8') + '\n;YAML');
  const world = YAML.parse(fs.readFileSync('rules/world_v0.4.yaml', 'utf8'));
  const b = YAML.parse(fs.readFileSync('rules/rapid/rapid_opus.yaml', 'utf8'));
  const R = E.rapidRules(E.buildRules(world, b, b).rules, { ...b.rapid });
  let g = E.rapidStart(R, 4);
  const { x, i } = endSeg(g, 0);
  const n = x.segs.length, cell = key(add(x.pos, x.segs[i].off));
  const pass = (s) => s.players.map((_, p) => E.forcedMoves(s, p)[0] || { type: 'pass' });
  g = structuredClone(g); g.rules = R;
  applyHits(g, g.ships.find((s) => s.id === x.id), i, 99, 'test');
  for (let t = 1; t <= 3; t++) {
    g = E.rapidTick(g, pass(g));
    assert.equal(g.ships.find((s) => s.id === x.id).segs.length, n, 'still grey after tick ' + t);
  }
  g = E.rapidTick(g, pass(g));
  assert.equal(g.ships.find((s) => s.id === x.id).segs.length, n - 1, 'gone after the fourth tick ends');
  assert.ok(!occupancy(g).has(cell) || occupancy(g).get(cell).ship.id !== x.id, 'its hex is no longer this ship\'s');
});
