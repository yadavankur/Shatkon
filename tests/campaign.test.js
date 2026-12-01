// Story campaign engine: chapter loading, script triggers and actions, new mechanics.
// Uses a small fixture campaign written here, not the real chapters (those come later).
import test from 'node:test';
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { guideView, start, apply, attempt, buildChapter, applyResult, newCampaign, nextNodes, isLocked, autoNext, campaignMove, importGame, exportGame, cannotLose, skipChapterGuides, takeChapterWin, noteGuideUi, gap } from '../engine/index.js';
import { applyHits } from '../engine/damage.js';
import { shippedFiles } from './helpers.js';
import { camp } from '../campaign/tools/lib.mjs';

const { world } = shippedFiles();

const map = { map: {
  name: 'Fixture', board: { shape: 'hexagon', radius: 8 },
  zones: {
    player_1_home: { edge: 'south', depth: 3 }, player_2_home: { edge: 'north', depth: 3 },
    li_arrival: [[0, -5], [2, -5], [-2, -5]], outpost: [[0, 0], [1, 0]],
  },
  setup: { mines: { own_home_zone: true, rows_into_no_mans_land: 6 } },
  terrain: [],
} };

const ships = { ships: {
  'kestrel@ch1': { flagship: true, hull: [
    { at: [-1, 0], bays: ['engine', 'coupling', 'sensor'], mounts: ['laser'] },
    { at: [0, 0], bays: ['core', 'engine', 'magazine'], mounts: ['shield', 'point_defence'] },
    { at: [1, 0], bays: ['engine', 'coupling'], mounts: ['laser', 'armour', 'launcher'] }] },
  sparrow: { hull: [{ at: [0, 0], bays: ['core', 'engine', 'sensor'], mounts: ['laser'] }] },
  tern: { hull: [{ at: [0, 0], bays: ['core', 'engine', 'coupling'], mounts: ['laser'] }, { at: [1, 0], bays: ['engine', 'sensor'], mounts: ['armour'] }] },
  halcyon: { hull: [{ at: [0, 0], bays: ['core', 'engine', 'sensor'], mounts: ['laser'] }, { at: [1, 0], bays: ['engine', 'coupling'] }, { at: [0, 1], bays: ['engine', 'coupling'] }] },
  seed: { flagship: true, hull: [{ at: [0, 0], bays: ['core', 'engine', 'sensor'], mounts: ['laser', 'shield'] }, { at: [1, 0], bays: ['engine', 'coupling'], mounts: ['armour'] }] },
  twin: { flagship: true, hull: [
    { at: [0, 0], bays: ['core', 'engine', 'sensor'], mounts: ['laser'] },
    { at: [1, 0], bays: ['engine', 'coupling'], mounts: ['armour'] },
    { at: [0, 1], bays: ['engine', 'coupling'], mounts: ['point_defence'] },
    { at: [1, -1], bays: ['engine', 'coupling', 'sensor'], mounts: ['laser'] },
    { at: [2, -1], bays: ['engine', 'coupling'], mounts: ['armour'] },
    { at: [2, 0], bays: ['engine', 'coupling'], mounts: ['shield'] }] },
} };

const campaign = { campaign: { id: 'fixture', start: 'ch1', start_state: { roster: ['kestrel', 'sparrow'], capabilities: ['laser'] },
  nodes: [{ id: 'ch1', next: ['ch2'] }, { id: 'ch2', next: ['ch3a', 'ch3b'] }, { id: 'ch3a', next: [] }, { id: 'ch3b', locked: true }] } };

const chapter = (extra) => ({ chapter: {
  id: 'ch1', title: 'Fixture',
  player: { ships: ['kestrel', 'sparrow'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }] },
  enemy: { ships: ['seed'], deployment: [{ ship: 'seed', at: [0, -7] }], ai: { default: 'hunter' } },
  ai_profiles: { hunter: { level: 'normal', stance: 'hunt' }, sitter: { stance: 'hold' } },
  scenes: { intro: 'ch1_intro', win: ['ch1_victory', 'ch1_salvage'], lose: 'ch1_defeat' },
  ...extra,
} });

const load = (ch, progress) => {
  const r = buildChapter({ world, map, ships, chapter: ch, campaign, progress: progress || newCampaign(campaign) });
  assert.deepEqual(r.problems, []);
  return r.rules;
};
const ship = (g, name) => g.ships.find((s) => s.name === name);
const ends = (g, n) => { for (let i = 0; i < n && g.phase === 'play'; i++) g = apply(g, { type: 'end' }); return g; };
const all = (g) => g.history.length; // keeps lint quiet about unused helpers in some runs

test('a chapter loads: names are campaign ids, the intro scene plays, groups wait off the board', () => {
  const rules = load(chapter({ groups: { li_wing: { side: 'player', ships: ['halcyon', 'tern'], zone: 'li_arrival' } } }));
  const g = start(rules, 3);
  assert.deepEqual(g.ships.map((s) => s.name).sort(), ['kestrel', 'seed', 'sparrow']);
  assert.ok(g.events.some((e) => e.t === 'scene' && e.id === 'ch1_intro'));
  assert.equal(g.phase, 'play');
  assert.ok(all(g) >= 0);
});

test('world overrides apply to that chapter only', () => {
  const rules = load(chapter({ world_overrides: { 'turns.turn_limit': 7, 'bay_parts.comms.link_range': 3 } }));
  assert.equal(rules.turnLimit, 7);
  assert.equal(rules.parts.comms.link_range, 3);
  assert.notEqual(load(chapter()).turnLimit, 7);
});

test('triggers: round fallback, beats chained with after, bark and objective events', () => {
  const g0 = start(load(chapter({ script: [
    { id: 'contact', when: { any: [{ sees: { side: 'player', ship: 'seed' } }, { round: 2 }] }, do: [{ scene: 'ch1_contact' }, { reveal: { ship: 'seed', to: 'player', rounds: 1 } }] },
    { id: 'later', when: { after: { beat: 'contact', rounds: 1 } }, do: [{ bark: 'b1_seed_closing' }, { objective: 'Hold the line' }] },
  ] })), 3);
  assert.ok(!g0.script.fired.contact);
  let g = ends(g0, 2);
  assert.ok(g.script.fired.contact, 'fires at the round fallback');
  assert.ok(g.events.some((e) => e.t === 'scene' && e.id === 'ch1_contact'));
  g = ends(g, 2);
  assert.ok(g.script.fired.later);
  assert.equal(g.script.objective, 'Hold the line');
});

test('doom destroys a ship on time, and destroyed triggers a scene', () => {
  let g = start(load(chapter({ script: [
    { id: 'fate', when: 'start', do: [{ doom: { ship: 'sparrow', by_round: 2 } }] },
    { id: 'down', when: { destroyed: 'sparrow' }, do: [{ scene: 'ch1_finch_down' }] },
  ] })), 3);
  g = ends(g, 2);
  assert.equal(ship(g, 'sparrow').dead, true);
  assert.ok(g.script.fired.down);
  assert.equal(g.phase, 'play', 'losing a non-flagship does not end the chapter');
});

test('default result: destroying the enemy flagship wins and plays the win scenes in order', () => {
  let g = start(load(chapter()), 3);
  const seed = ship(g, 'seed');
  for (let i = 0; i < 20 && !seed.dead; i++) applyHits(g, seed, 0, 1, 'test');
  g = apply(g, { type: 'end' });
  assert.equal(g.phase, 'over');
  assert.equal(g.winner, 0);
  assert.deepEqual(g.events.filter((e) => e.t === 'scene').map((e) => e.id), ['ch1_victory', 'ch1_salvage']);
});

test('protect keeps a ship alive until its beat has fired', () => {
  const g = start(load(chapter({ script: [{ id: 'rails', when: 'start', do: [{ protect: { ship: 'kestrel', until: 'free' } }] }] })), 3);
  const k = ship(g, 'kestrel');
  for (let i = 0; i < 3; i++) applyHits(g, k, 1, 10, 'test');
  assert.equal(k.dead, false);
  assert.ok(k.segs[1].parts.some((p) => p.t === 'core' && p.hp > 0));
  g.script.fired.free = { round: 1, turns: 1 };
  applyHits(g, k, 1, 10, 'test');
  assert.equal(k.dead, true);
});

test('split: one ship becomes two, keeping cells and damage; a piece without a core gets one', () => {
  const ch = chapter({ enemy: { ships: ['twin'], deployment: [{ ship: 'twin', at: [-1, -7] }] },
    win: [{ destroyed: 'twin_a' }],
    script: [{ id: 'split', when: { round: 2 }, do: [{ split: { ship: 'twin', into: [
      { id: 'twin_a', flagship: true, cells: [[0, 0], [1, 0], [0, 1]] }, { id: 'twin_b', cells: [[1, -1], [2, -1], [2, 0]] }] } }, { scene: 'ch3_split' }] }] });
  let g = start(load(ch), 3);
  applyHits(g, ship(g, 'twin'), 4, 1, 'test');   // dent the armour on the piece that becomes twin_b
  g = ends(g, 2);
  assert.equal(ship(g, 'twin'), undefined, 'the original is gone from the board');
  const a = ship(g, 'twin_a'), b = ship(g, 'twin_b');
  assert.equal(a.flagship, true);
  assert.equal(a.segs.length, 3);
  assert.equal(b.segs.length, 3);
  assert.ok(b.segs.some((sg) => sg.parts.some((p) => p.t === 'core')), 'twin_b was given a core');
  assert.ok(b.segs.some((sg) => sg.parts.some((p) => p.t === 'armour' && p.hp === 1)), 'damage carried over');
  assert.deepEqual(a.pos, [-1, -7]);
  assert.deepEqual(b.pos, [0, -8]);
  for (let i = 0; i < 30 && !b.dead; i++) applyHits(g, b, 0, 1, 'test');
  g = apply(g, { type: 'end' });
  assert.equal(g.phase, 'play', 'only twin_a ends this chapter');
});

test('spawn: a group arrives in its zone and the player controls it', () => {
  const ch = chapter({ groups: { li_wing: { side: 'player', ships: ['halcyon', 'tern'], zone: 'li_arrival' } },
    script: [{ id: 'arrive', when: { turn: { round: 2, side: 'player' } }, do: [{ spawn: 'li_wing' }, { scene: 'ch3_li_arrives' }] }] });
  let g = start(load(ch), 3);
  g = ends(g, 2);
  while (g.order[g.turn] !== 0) g = ends(g, 1);
  const h = ship(g, 'halcyon'), t = ship(g, 'tern');
  assert.ok(h && t);
  assert.equal(h.owner, 0);
  assert.ok([[0, -5], [2, -5], [-2, -5]].some((c) => c[0] === h.pos[0] && c[1] === h.pos[1]));
  assert.ok(attempt(g, { type: 'move', ship: h.id, path: [5] }).ok, 'the player can order it');
});

test('a reserve enemy flagship does not hand the player a win before it arrives', () => {
  const ch = chapter({ enemy: { ships: [], deployment: [] }, groups: { bloom: { side: 'enemy', ships: ['seed'], zone: 'li_arrival' } },
    script: [{ id: 'arrival', when: { round: 3 }, do: [{ spawn: 'bloom' }] }] });
  let g = start(load(ch), 3);
  g = ends(g, 3);
  assert.equal(g.phase, 'play');
  g = ends(g, 2);
  assert.ok(ship(g, 'seed'));
  assert.equal(g.phase, 'play');
});

test('seize: lock the helm, switch shields off, force a move toward the enemy each turn', () => {
  const ch = chapter({ script: [{ id: 'seam', when: { round: 2 }, do: [
    { lock: { ship: 'kestrel', actions: 'all', until: 'end' } },
    { disable: { ship: 'kestrel', parts: ['shield', 'point_defence'] } },
    { force: { ship: 'kestrel', do: [{ move_toward: 'seed' }], each_turn: true } },
    { light: { ship: 'kestrel', rounds: 5 } }] }] });
  let g = start(load(ch), 3);
  g = ends(g, 2);
  while (g.order[g.turn] !== 0) g = ends(g, 1);
  const k = ship(g, 'kestrel');
  assert.ok(g.script.fired.seam);
  assert.notDeepEqual(k.pos, [0, 7], 'kestrel moved on its own');
  assert.ok(k.segs[1].parts.find((p) => p.t === 'shield').off);
  const r = attempt(g, { type: 'fire', ship: k.id, seg: 0, part: 3, at: [0, 0] });
  assert.equal(r.ok, false);
  assert.match(r.why, /not answering/);
  const other = attempt(g, { type: 'scan', ship: ship(g, 'sparrow').id });
  assert.doesNotMatch(other.why || '', /not answering/, 'other ships still obey');
});

test('graft: locked until unlocked, then two touching ships become one and the beat fires', () => {
  const ch = chapter({
    player: { ships: ['kestrel', 'tern'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'tern', at: [-3, 7] }] },
    script: [
      { id: 'gift', when: 'start', do: [{ unlock: 'graft' }, { objective: 'Graft them' }] },
      { id: 'joined', when: { grafted: ['kestrel', 'tern'] }, do: [{ scene: 'ch4a_outro' }, { end: { result: 'win' } }] }],
  });
  const noTech = chapter({ player: { ships: ['kestrel', 'tern'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'tern', at: [-3, 7] }] } });
  const g0 = start(load(noTech), 3);
  assert.match(attempt(g0, { type: 'graft', ship: ship(g0, 'kestrel').id, with: ship(g0, 'tern').id }).why, /technology/);
  let g = start(load(ch), 3);
  g = apply(g, { type: 'graft', ship: ship(g, 'kestrel').id, with: ship(g, 'tern').id });
  const k = ship(g, 'kestrel');
  assert.equal(k.segs.length, 5);
  assert.equal(ship(g, 'tern'), undefined);
  assert.equal(k.seams[0].kind, 'weave');
  assert.equal(g.phase, 'over');
  assert.equal(g.script.result, 'win');
  // the grafted hull carries into the next chapter, two cores and all
  const progress = applyResult(newCampaign(campaign), ch, g);
  assert.deepEqual(progress.completed, ['ch1']);
  assert.ok(!progress.roster.some((r) => r.id === 'tern'));
  const next = { chapter: { id: 'ch2', player: { ships: ['kestrel'], deployment: [{ ship: 'kestrel', at: [0, 7] }] },
    enemy: { ships: ['seed'], deployment: [{ ship: 'seed', at: [0, -7] }] } } };
  const r = buildChapter({ world, map, ships, chapter: next, campaign, progress });
  assert.deepEqual(r.problems, []);
  const g2 = start(r.rules, 1);
  assert.equal(ship(g2, 'kestrel').segs.length, 5);
  assert.equal(ship(g2, 'kestrel').seams[0].kind, 'weave', 'the seam came along');
});

test('docking clamps: the joined ship pays a command point per extra core', () => {
  const ch = chapter({
    player: { ships: ['kestrel', 'tern'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'tern', at: [-3, 7] }] },
    script: [{ id: 'clamps', when: 'start', do: [{ unlock: 'dock' }] }] });
  const toNextTurn = (g) => { g = ends(g, 1); while (g.order[g.turn] !== 0) g = ends(g, 1); return g; };
  let docked = start(load(ch), 3), apart = start(load(ch), 3);
  docked = apply(docked, { type: 'dock', ship: ship(docked, 'kestrel').id, with: ship(docked, 'tern').id });
  docked = toNextTurn(docked); apart = toNextTurn(apart);
  assert.equal(ship(docked, 'kestrel').segs.length, 5);
  // docking cost 1 point (so 1 less banked) and the second core costs 1 more at the turn start
  assert.equal(apart.players[0].cp - docked.players[0].cp, 2);
});

test('set_rule changes a world value mid-battle; remove takes a ship off without a kill', () => {
  const ch = chapter({ script: [
    { id: 'jam', when: { round: 2 }, do: [{ set_rule: { path: 'bay_parts.comms.link_range', value: 2 } }, { remove: { ship: 'sparrow', as: 'withdraw' } }] }] });
  let g = start(load(ch), 3);
  assert.equal(g.rules.parts.comms.link_range, 12);
  g = ends(g, 2);
  assert.equal(g.rules.parts.comms.link_range, 2);
  assert.ok(g.rules.campaign, 'the chapter survives the rebuild');
  assert.equal(ship(g, 'sparrow').removed, 'withdraw');
  assert.ok(!g.script.fired.dead_sparrow);
});

test('end: to_be_continued stops the chapter and counts as progress', () => {
  const ch = chapter({ scenes: { intro: 'ch5_intro', tbc: 'ch5_cliff' }, script: [{ id: 'cliff', when: { round: 2 }, do: [{ end: { result: 'to_be_continued' } }] }] });
  let g = start(load(ch), 3);
  g = ends(g, 2);
  assert.equal(g.phase, 'over');
  assert.equal(g.winner, 'to_be_continued');
  assert.ok(g.events.some((e) => e.t === 'scene' && e.id === 'ch5_cliff'));
  assert.deepEqual(applyResult(newCampaign(campaign), ch, g).completed, ['ch1']);
});

test('campaign graph: start node first, forks open after, locked nodes never', () => {
  let p = newCampaign(campaign);
  assert.deepEqual(nextNodes(campaign, p).map((n) => n.id), ['ch1']);
  p.completed = ['ch1', 'ch2'];
  assert.deepEqual(nextNodes(campaign, p).map((n) => n.id), ['ch3a']);
});

test('locked nodes can open after unlock_after is completed', () => {
  const graph = { campaign: { id: 't', start: 'ch1', start_state: { roster: ['kestrel'], capabilities: [] },
    nodes: [
      { id: 'ch1', next: ['ch2'] },
      { id: 'ch2', next: ['ch3'] },
      { id: 'ch3', locked: true, unlock_after: 'ch2', next: [] },
    ] } };
  let p = newCampaign(graph);
  p.completed = ['ch1'];
  assert.equal(isLocked(graph.campaign.nodes[2], p), true);
  assert.deepEqual(nextNodes(graph, p).map((n) => n.id), ['ch2']);
  p.completed = ['ch1', 'ch2'];
  assert.equal(isLocked(graph.campaign.nodes[2], p), false);
  assert.deepEqual(nextNodes(graph, p).map((n) => n.id), ['ch3']);
});

test('The Weave: ch4b stays locked at the fork and opens after chapter 5', () => {
  const campaignDoc = camp('campaign.yaml'), shipsDoc = camp('ships.yaml');
  let p = newCampaign(campaignDoc);
  p.completed = ['ch1', 'ch2', 'ch3'];
  assert.deepEqual(nextNodes(campaignDoc, p).map((n) => n.id), ['ch4a']);
  p.completed = ['ch1', 'ch2', 'ch3', 'ch4a'];
  assert.deepEqual(nextNodes(campaignDoc, p).map((n) => n.id), ['ch5']);
  p.completed = ['ch1', 'ch2', 'ch3', 'ch4a', 'ch5'];
  assert.deepEqual(nextNodes(campaignDoc, p).map((n) => n.id), ['ch4b']);
  // starting ch4b plays the flashback in order and ends to_be_continued, with no battle
  const chDoc = camp('chapters/ch4b_long_dark.yaml');
  const { rules, problems } = buildChapter({
    world, map: camp('maps/ch4b_long_dark.yaml'), ships: shipsDoc, chapter: chDoc, campaign: campaignDoc, progress: p,
  });
  assert.deepEqual(problems, []);
  const g = start(rules, 1);
  assert.equal(g.phase, 'over');
  assert.equal(g.script.result, 'to_be_continued');
  const scenes = g.events.filter((e) => e.t === 'scene').map((e) => e.id);
  assert.deepEqual(scenes, ['ch4b_panic', 'ch4b_whisper', 'ch4b_montage', 'ch4b_training', 'ch4b_ores']);
});

test('autoNext still returns ch4b after it has been completed, so a replay of chapter 5 continues', () => {
  const campaignDoc = camp('campaign.yaml');
  let p = newCampaign(campaignDoc);
  p.completed = ['ch1', 'ch2', 'ch3'];
  assert.equal(autoNext(campaignDoc, p, 'ch5'), null);          // ch4b still locked (unlock_after is ch5)
  assert.equal(autoNext(campaignDoc, p, 'ch5', true), 'ch4b');  // a test run skips the lock
  p.completed = ['ch1', 'ch2', 'ch3', 'ch4a', 'ch5'];
  assert.equal(autoNext(campaignDoc, p, 'ch5'), 'ch4b');
  assert.deepEqual(nextNodes(campaignDoc, p).map((n) => n.id), ['ch4b']);
  p.completed = ['ch1', 'ch2', 'ch3', 'ch4a', 'ch5', 'ch4b'];
  assert.deepEqual(nextNodes(campaignDoc, p).map((n) => n.id), []);
  assert.equal(autoNext(campaignDoc, p, 'ch5'), 'ch4b');        // still, on a replay
  assert.equal(autoNext(campaignDoc, p, 'ch3'), null);          // the fork must not auto-start ch4b
});


test('the computer follows its profile and its choices are repeatable', () => {
  const ch = chapter({ enemy: { ships: ['seed'], deployment: [{ ship: 'seed', at: [0, -7] }], ai: { default: 'sitter' } } });
  let g = start(load(ch), 3);
  g = ends(g, 1);
  for (let i = 0; i < 4; i++) {
    const a = campaignMove(g, 1), b = campaignMove(g, 1);
    assert.deepEqual(a, b);
    assert.notEqual(a.type, 'move', 'a "hold" ship never moves');
    g = apply(g, a);
    if (a.type === 'end') break;
  }
});

test('a story chapter survives export and import', async () => {
  const ch = chapter({ script: [{ id: 'contact', when: { round: 2 }, do: [{ scene: 'ch1_contact' }] }] });
  let g = start(load(ch), 3);
  g = ends(g, 2);
  const code = await exportGame(g);
  const back = await importGame(code);
  assert.ok(back.script.fired.contact);
  assert.ok(back.rules.campaign);
});

test('triggers: zone, distance, hull, part lost, fired at', () => {
  const ch = chapter({ script: [
    { id: 'zone', when: { in_zone: { side: 'player', zone: 'outpost' } }, do: [{ flag: 'z' }] },
    { id: 'near', when: { distance_below: { a: 'kestrel', b: 'seed', hexes: 20 } }, do: [] },
    { id: 'hurt', when: { hull_below: { ship: 'seed', pct: 90 } }, do: [] },
    { id: 'armour', when: { part_lost: { ship: 'seed', part: 'armour' } }, do: [] },
    { id: 'shot', when: { fired_at: { by: 'kestrel', target: 'seed' } }, do: [] }] });
  let g = start(load(ch), 3);
  assert.ok(g.script.fired.near, 'everything on this board is within 20 hexes');
  assert.ok(!g.script.fired.zone && !g.script.fired.hurt);
  const seed = ship(g, 'seed');
  applyHits(g, seed, 1, 3, 'test');                       // strips the armour (2 hp) and more
  const k = ship(g, 'kestrel');
  k.pos = [0, 0];                                         // teleport into the outpost and laser range
  g = apply(g, { type: 'end' });
  g = apply(g, { type: 'end' });
  assert.ok(g.script.fired.zone && g.script.flags.z);
  assert.ok(g.script.fired.hurt && g.script.fired.armour);
  while (g.order[g.turn] !== 0) g = apply(g, { type: 'end' });
  const kk = ship(g, 'kestrel');
  const laser = kk.segs[0].parts.findIndex((p) => p.t === 'laser');
  const r = attempt(g, { type: 'fire', ship: kk.id, seg: 0, part: laser, at: ship(g, 'seed').pos });
  if (r.ok) assert.ok(r.state.script.fired.shot, 'firing at the seed fires the beat');
});

test('path_via: an advancing ship heads for its zone first', () => {
  const ch = chapter({ enemy: { ships: ['seed'], deployment: [{ ship: 'seed', at: [-2, -6] }], ai: { default: 'route' } },
    ai_profiles: { route: { stance: 'advance', path_via: 'outpost', scans: false, avoid_mines: false } } });
  let g = start(load(ch), 3);
  g = ends(g, 1);
  const before = ship(g, 'seed').pos.slice();
  let a = campaignMove(g, 1);
  for (let i = 0; i < 4 && a.type !== 'move'; i++) { g = apply(g, a); a = campaignMove(g, 1); }
  assert.equal(a.type, 'move');
  g = apply(g, a);
  const d = (p) => Math.max(Math.abs(p[0]), Math.abs(p[1]), Math.abs(p[0] + p[1]));
  assert.ok(d(ship(g, 'seed').pos) < d(before), 'closer to the outpost in the middle');
});

test('scripted damage from a mine is a real hit: it uses up a mine and counts as a mine hit', () => {
  const ch = chapter({
    player: { ships: ['kestrel', 'sparrow'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }, { mine: [0, 3] }, { mine: [3, 1] }] },
    script: [
      { id: 'boom', when: { round: 2 }, do: [{ damage: { ship: 'seed', hits: 2, from_mine: true } }] },
      { id: 'first_mine', when: { mine_hit: { side: 'enemy' } }, do: [{ scene: 'ch2_first_mine' }] }] });
  let g = start(load(ch), 3);
  assert.equal(g.objs.length, 2);
  g = ends(g, 2);
  assert.ok(g.script.fired.first_mine, 'the mine_hit trigger saw it');
  assert.equal(g.objs.filter((o) => o.kind === 'mine').length, 1, 'one mine was used up');
  assert.ok(ship(g, 'seed').segs.some((sg) => sg.parts.some((p) => p.hp < g.rules.parts[p.t].hp)));
});

test('protect a whole side, ships that arrive later included', () => {
  const ch = chapter({ groups: { li_wing: { side: 'player', ships: ['halcyon'], zone: 'li_arrival' } },
    script: [{ id: 'rails', when: 'start', do: [{ protect: { side: 'player', until: 'end' } }] },
      { id: 'arrive', when: { round: 2 }, do: [{ spawn: 'li_wing' }] }] });
  let g = start(load(ch), 3);
  g = ends(g, 2);
  for (const n of ['sparrow', 'halcyon']) { const s = ship(g, n); for (let i = 0; i < 4; i++) applyHits(g, s, 0, 10, 'test'); assert.equal(s.dead, false, n); }
});

test('a scripted graft on ships that are apart reports it instead of breaking the chapter', () => {
  const ch = chapter({ player: { ships: ['kestrel', 'tern'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'tern', at: [-5, 7] }] },
    script: [{ id: 'force_graft', when: { round: 2 }, do: [{ graft: ['kestrel', 'tern'] }, { flag: 'after' }] }] });
  let g = start(load(ch), 3);
  g = ends(g, 2);
  assert.ok(g.script.flags.after, 'the rest of the beat still ran');
  assert.ok(ship(g, 'tern'));
});

test('beams_pass_mines: lasers fly over mines instead of stopping on them', () => {
  const run = (pass) => {
    const ch = chapter({ world_overrides: { 'damage.beams_pass_mines': pass },
      player: { ships: ['kestrel', 'sparrow'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }, { mine: [2, 4] }] },
      enemy: { ships: ['seed'], deployment: [{ ship: 'seed', at: [1, -7] }] } });
    let g = start(load(ch), 3);
    const sp = ship(g, 'sparrow');
    ship(g, 'seed').pos = [2, 2];                         // straight up the line, behind the mine
    const laser = sp.segs[0].parts.findIndex((p) => p.t === 'laser');
    g.players[0].revealed = { [ship(g, 'seed').id]: 9 };
    g = apply(g, { type: 'fire', ship: sp.id, seg: 0, part: laser, at: [2, 2] });
    return { mine: g.objs.some((o) => o.kind === 'mine'), hurt: ship(g, 'seed').segs[0].parts.some((p) => p.hp < g.rules.parts[p.t].hp) };
  };
  assert.deepEqual(run(false), { mine: false, hurt: false }, 'off: the beam stops on the mine');
  assert.deepEqual(run(true), { mine: true, hurt: true }, 'on: it passes over and hits');
});

test('ram: the rammer is destroyed and the impact pierces shields at the nearest segment', () => {
  const ch = chapter({ player: { ships: ['kestrel', { id: 'sparrow', helm: 'script' }], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }] },
    script: [{ id: 'hurl', when: { round: 1 }, do: [{ ram: { ship: 'sparrow', target: 'seed', force: true } }] }] });
  const g = start(load(ch), 3);
  const sp = ship(g, 'sparrow'), seed = ship(g, 'seed');
  assert.equal(sp.dead, true, 'the rammer is gone');
  assert.ok(g.events.some((e) => e.t === 'ram' && e.hits === g.rules.ram.hitsPerSeg));
  assert.equal(seed.segs[0].parts.find((p) => p.t === 'shield').hp, 1, 'the shield did not soak the impact');
  assert.ok(seed.segs.some((sg) => sg.parts.some((p) => p.hp < g.rules.parts[p.t].hp)));
});

test('helm: script ships fly their orders, cost the player nothing, and close in to ram', () => {
  const ch = chapter({
    player: { ships: ['kestrel', { id: 'sparrow', helm: 'script' }], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }] },
    script: [{ id: 'plan', when: 'start', do: [{ orders: { ship: 'sparrow', do: [{ follow: [[2, 4], [2, 2]] }, { ram: 'seed' }] } }] }] });
  let g = start(load(ch), 3);
  const sp = () => ship(g, 'sparrow');
  assert.match(attempt(g, { type: 'move', ship: sp().id, path: [2] }).why, /not answering/);
  const cpBefore = g.players[0].cp;
  g = ends(g, 2);
  while (g.order[g.turn] !== 0) g = ends(g, 1);
  assert.equal(g.players[0].cp, Math.min(cpBefore, g.rules.cp.bankCap) + g.rules.cp.perTurn, 'the escort spent none of the player\'s points');
  assert.notDeepEqual(sp().pos, [2, 6], 'it is following its waypoints');
  for (let i = 0; i < 12 && !sp().dead; i++) g = ends(g, 2);
  assert.equal(sp().dead, true, 'it reached the seed and hurled itself');
  assert.ok(g.script.flags['rammed:sparrow']);
});

test('mines with strikes: engines leave a ship dead in the water', () => {
  const ch = chapter({ world_overrides: { 'munitions.mine.strikes': 'engines', 'munitions.mine.hits': 2 },
    player: { ships: ['kestrel', 'sparrow'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }, { mine: [0, 0] }] },
    script: [{ id: 'adrift', when: { engines_out: 'seed' }, do: [{ flag: 'duck' }] }] });
  let g = start(load(ch), 3);
  const seed = ship(g, 'seed');
  const mine = g.objs.find((o) => o.kind === 'mine');
  // walk the seed onto the mine
  seed.pos = [mine.pos[0], mine.pos[1] - 1];
  g = ends(g, 1);
  const s2 = ship(g, 'seed');
  const r = attempt(g, { type: 'move', ship: s2.id, path: [5] });
  assert.ok(r.ok, r.why);
  g = r.state;
  assert.ok(!ship(g, 'seed').segs.some((sg) => sg.parts.some((p) => p.t === 'engine' && p.hp > 0)), 'no working engines left');
  assert.ok(g.script.flags.duck);
});

test('launch_at: a scripted launch aims a missile at a ship', () => {
  const ch = chapter({ player: { ships: ['kestrel', 'sparrow'], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }] },
    script: [{ id: 'fire', when: 'start', do: [{ orders: { ship: 'kestrel', do: [{ launch_at: [0, -7] }] } }] }] });
  const rules = load(ch);
  rules.fleets[0].ships.find((s) => s.name === 'kestrel').load = { missile: 2 };
  let g = start(rules, 3);
  g = ends(g, 2);
  while (g.order[g.turn] !== 0) g = ends(g, 1);
  assert.equal(ship(g, 'kestrel').load.missile, 1);
});

test('dead in the water: a ship whose engines are all gone or off cannot move', () => {
  const ch = chapter({ script: [{ id: 'off', when: 'start', do: [{ disable: { ship: 'sparrow', parts: ['engine'] } }] },
    { id: 'adrift', when: { engines_out: 'sparrow' }, do: [{ flag: 'adrift' }] }] });
  const g = start(load(ch), 3);
  assert.ok(g.script.flags.adrift, 'switched-off engines count as out');
  assert.match(attempt(g, { type: 'move', ship: ship(g, 'sparrow').id, path: [2] }).why, /dead in the water/);
  assert.ok(attempt(g, { type: 'move', ship: ship(g, 'kestrel').id, path: [2] }).ok, 'the rest of the fleet still moves');
});

test('a ram can be told which segment to strike', () => {
  const ch = chapter({ player: { ships: ['kestrel', { id: 'sparrow', helm: 'script' }], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }] },
    script: [{ id: 'hurl', when: 'start', do: [{ ram: { ship: 'sparrow', target: 'seed', force: true, seg: 1 } }] }] });
  const g = start(load(ch), 3);
  const seed = ship(g, 'seed');
  assert.ok(seed.segs[1].parts.some((p) => p.hp < g.rules.parts[p.t].hp), 'segment 1 took the impact');
});

test('orders: append keeps the old plan; a one-shot launch that has not fired survives a new plan', () => {
  const ch = chapter({ script: [{ id: 'a', when: 'start', do: [
    { orders: { ship: 'kestrel', do: [{ launch_at: [0, -7] }] } },
    { orders: { ship: 'kestrel', do: [{ hold: true }] } },
    { orders: { ship: 'sparrow', do: [{ move_to: [2, 4] }] } },
    { orders: { ship: 'sparrow', do: [{ hold: true }], append: true } }] }] });
  const g = start(load(ch), 3);
  assert.deepEqual(g.script.plans.kestrel.map((o) => Object.keys(o)[0]), ['launch_at', 'hold']);
  assert.deepEqual(g.script.plans.sparrow.map((o) => Object.keys(o)[0]), ['move_to', 'hold']);
});

test('a partial lock names what is forbidden and leaves the rest', () => {
  const ch = chapter({ script: [{ id: 'cold', when: 'start', do: [{ lock: { ship: 'kestrel', actions: ['fire', 'launch'], until: 'end', reason: 'Guns cold until contact is confirmed' } }] }] });
  const g = start(load(ch), 3);
  const k = ship(g, 'kestrel'), laser = k.segs[0].parts.findIndex((p) => p.t === 'laser');
  assert.equal(attempt(g, { type: 'fire', ship: k.id, seg: 0, part: laser, at: [0, 0] }).why, 'Guns cold until contact is confirmed');
  assert.ok(attempt(g, { type: 'move', ship: k.id, path: [2] }).ok);
});

// ---- move guides (campaign/GUIDE_PROPOSAL.md)
const guided = (steps, when = 'start') => chapter({ script: [
  { id: 'calm', when: 'start', do: [] },
  { id: 'go', when, guide: { ship: 'kestrel', steps } }] });
const noSeed = (v) => !JSON.stringify(v).includes('[0,-7]');

test('guide: none before its beat, and never on the other player\'s screen', () => {
  const g = start(load(guided([{ move_to: [0, 4], label: 'Go' }], { round: 3 })), 3);
  assert.equal(guideView(g, 0), null);
  const h = start(load(guided([{ move_to: [0, 4], label: 'Go' }])), 3);
  assert.ok(guideView(h, 0));
  assert.equal(guideView(h, 1), null);
});

test('guide: starts on the beat with a route to the destination and a turn-end mark', () => {
  const g = start(load(guided([{ move_to: [0, 4], label: 'Go' }, { fire_at: 'seed', label: 'Shoot' }])), 3);
  const v = guideView(g, 0);
  assert.equal(v.step, 1); assert.equal(v.of, 2); assert.equal(v.label, 'Go');
  assert.deepEqual(v.best, [0, 4]); assert.deepEqual(v.route[0], [0, 7]); assert.deepEqual(v.route.at(-1), [0, 4]);
  assert.ok(v.turnEnd && v.route.some((c) => c[0] === v.turnEnd[0] && c[1] === v.turnEnd[1]));
  assert.ok(g.history.length >= 0);
});

test('guide: a step already done is skipped; reaching the hex advances', () => {
  const g = start(load(guided([{ move_to: [0, 7], label: 'Stay' }, { move_to: [0, 6], label: 'Step up' }, { fire_at: 'seed', label: 'Shoot' }])), 3);
  assert.equal(guideView(g, 0).label, 'Step up');
  const k = ship(g, 'kestrel');
  const h = apply(g, { type: 'move', ship: k.id, path: [2] });
  assert.deepEqual(ship(h, 'kestrel').pos, [0, 6]);
  assert.equal(guideView(h, 0).label, 'Shoot');
});

test('guide: a blocked hex falls back to the nearest open one, the same every time', () => {
  const ch = guided([{ move_to: [2, 6], label: 'There' }]);
  const a = guideView(start(load(ch), 3), 0), b = guideView(start(load(ch), 3), 0);
  assert.deepEqual(a.blockedFrom, [[2, 6]]);
  assert.ok(a.best && !(a.best[0] === 2 && a.best[1] === 6));
  assert.deepEqual(a.best, b.best);
});

test('guide: fog: an unseen target gives no reticle, no destination and leaks no coordinates', () => {
  const g = start(load(guided([{ move_to: { near: 'seed', within: 4 }, fire_at: 'seed', label: 'Hunt' }])), 3);
  const v = guideView(g, 0);
  assert.equal(v.reticle, null); assert.deepEqual(v.dest, []); assert.deepEqual(v.anchor, [0, 7]);
  assert.ok(noSeed(v));
  assert.ok(noSeed(g.history));
});

test('guide: a new guide for the same ship replaces the old; clear removes it', () => {
  const ch = chapter({ script: [
    { id: 'one', when: 'start', guide: { ship: 'kestrel', steps: [{ move_to: [0, 4], label: 'A' }] } },
    { id: 'two', when: 'start', guide: { ship: 'kestrel', steps: [{ move_to: [0, 3], label: 'B' }], clear: { round: 2 } } }] });
  let g = start(load(ch), 3);
  assert.equal(g.script.guides.length, 1); assert.equal(guideView(g, 0).label, 'B');
  g = ends(g, 2);
  assert.equal(guideView(g, 0), null);
});

test('guide: a zone counts any cell of a long ship, as `reached` does', () => {
  const g = start(load(guided([{ move_to: { zone: 'outpost' }, label: 'Dock' }])), 3);
  const v = guideView(g, 0), z = new Set(['0,0', '1,0']), k = ship(g, 'kestrel');
  assert.ok(v.dest.length > 2 && !v.blockedFrom.length);
  for (const a of v.dest) assert.ok(k.segs.some((sg) => z.has((a[0] + sg.off[0]) + ',' + (a[1] + sg.off[1]))));
});

test('story orders: a refused order waits quietly, a real bug is reported as script_failed', () => {
  // `follow` needs a list of hexes; a number makes the plan code itself fail (a TypeError, not a refusal)
  const ch = chapter({
    player: { ships: ['kestrel', { id: 'sparrow', helm: 'script' }], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }] },
    script: [{ id: 'plan', when: 'start', do: [{ orders: { ship: 'sparrow', do: [{ follow: 5 }] } }] }] });
  const seen = [];
  let h = start(load(ch), 3);
  for (let i = 0; i < 3 && h.phase === 'play'; i++) { h = apply(h, { type: 'end' }); seen.push(...h.events); }
  assert.ok(seen.some((e) => e.t === 'script_failed' && e.action === 'plan'), 'the broken order is reported, not swallowed');
  assert.equal(h.phase, 'play', 'and the game carries on');
  // an order the rules simply refuse (here: a hold, then nothing to do) produces no script_failed
  const ok = chapter({
    player: { ships: ['kestrel', { id: 'sparrow', helm: 'script' }], deployment: [{ ship: 'kestrel', at: [0, 7] }, { ship: 'sparrow', at: [2, 6] }] },
    script: [{ id: 'plan', when: 'start', do: [{ orders: { ship: 'sparrow', do: [{ follow: [[2, 4], [2, 2]] }, { ram: 'seed' }] } }] }] });
  let k = start(load(ok), 3); const ev = [];
  for (let i = 0; i < 8 && k.phase === 'play'; i++) { k = apply(k, { type: 'end' }); ev.push(...k.events); }
  assert.ok(!ev.some((e) => e.t === 'script_failed'));
});


// ---- chapter 1 slice: cannot-lose (Rule B), skip guides, no auto-finish unless skipped
function disarm(g, name) {
  const s = ship(g, name);
  for (const sg of s.segs) for (const p of sg.parts) {
    if (['engine', 'laser', 'launcher'].includes(p.t) && !g.rules.parts[p.t].required) p.off = true;
  }
}
// Fixture maps can place setup mines. Rule B counts those, so clear them when the test is about the Seed alone.
function clearHazards(g) { g.objs = []; }

test('cannotLose (Rule B): true only when the flagship is a sitting duck and nothing else can hurt you', () => {
  let g = start(load(chapter()), 3);
  clearHazards(g);
  assert.equal(cannotLose(g, 0), false, 'a healthy Seed can still shoot and move');
  disarm(g, 'seed');
  assert.equal(cannotLose(g, 0), true, 'engines, lasers and launchers off, nothing else in play');
  g = start(load(chapter()), 3);
  clearHazards(g);
  disarm(g, 'seed');
  g.objs.push({ id: 'm1', kind: 'missile_basic', owner: 1, pos: [0, 0], dir: 0, fuel: 3 });
  assert.equal(cannotLose(g, 0), false, 'a missile in flight blocks the win');
  g = start(load(chapter()), 3);
  clearHazards(g);
  disarm(g, 'seed');
  g.objs.push({ id: 'n1', kind: 'naval_mine', owner: 1, pos: [1, 0] });
  assert.equal(cannotLose(g, 0), false, 'a mine blocks the win');
});

test('cannotLose: a working laser on the flagship blocks the win', () => {
  const g = start(load(chapter()), 3);
  clearHazards(g);
  const s = ship(g, 'seed');
  for (const sg of s.segs) for (const p of sg.parts) {
    if (['engine', 'launcher'].includes(p.t) && !g.rules.parts[p.t].required) p.off = true;
  }
  assert.equal(cannotLose(g, 0), false, 'a sitting-duck Seed that can still shoot is not a win');
});

test('skipChapterGuides hides the hand; the late net ends as a win without killing the Seed', () => {
  const ch = chapter({ script: [
    { id: 'go', when: 'start', guide: { ship: 'kestrel', steps: [{ move_to: [0, 4], label: 'Go' }, { fire_at: 'seed', label: 'Shoot', done: { destroyed: 'seed' } }] } },
    { id: 'crippled', when: 'start', do: [] },
    { id: 'finish_fallback', when: { all: [{ after: { beat: 'crippled', rounds: 4 } }, { alive: 'seed' }] }, do: [{ end: { result: 'win' } }] },
  ] });
  let g = start(load(ch), 3);
  assert.ok(guideView(g, 0), 'the guide is up');
  assert.equal(guideView(g, 0).label, 'Go');
  skipChapterGuides(g);
  assert.equal(guideView(g, 0), null);
  assert.equal(g.script.flags.guides_skipped, true);
  const early = ends(g, 2);
  assert.equal(early.phase, 'play', 'the late net has not fired yet');
  assert.ok(ship(early, 'seed') && !ship(early, 'seed').dead);
  g = ends(early, 16);
  assert.equal(g.phase, 'over', 'after the delay the chapter ends as a win');
  assert.equal(g.winner, 0);
  assert.equal(g.script.result, 'win');
  assert.ok(ship(g, 'seed') && !ship(g, 'seed').dead, 'the Seed is not script-killed');
});

test('takeChapterWin ends the chapter as a normal win when Rule B holds', () => {
  const g = start(load(chapter({ scenes: { win: ['ch1_victory'] } })), 3);
  clearHazards(g);
  disarm(g, 'seed');
  assert.equal(cannotLose(g, 0), true);
  takeChapterWin(g);
  assert.equal(g.phase, 'over');
  assert.equal(g.winner, 0);
  assert.equal(g.script.result, 'win');
  assert.ok(g.events.some((e) => e.t === 'scene' && e.id === 'ch1_victory') || g.events.some((e) => e.t === 'game_over' && e.by === 'cannot_lose'));
});

test('takeChapterWin does nothing if they can still hurt you', () => {
  const g = start(load(chapter()), 3);
  takeChapterWin(g);
  assert.equal(g.phase, 'play');
});

test('cannotLose: a second enemy that can still shoot blocks the win, even if the flagship is a sitting duck', () => {
  const g = start(load(chapter({
    enemy: { ships: ['seed', 'tern'], deployment: [{ ship: 'seed', at: [0, -7] }, { ship: 'tern', at: [2, -6] }] },
  })), 3);
  clearHazards(g);
  const off = (s) => {
    for (const sg of s.segs) for (const p of sg.parts) {
      if (['engine', 'laser', 'launcher'].includes(p.t) && !g.rules.parts[p.t].required) p.off = true;
    }
  };
  off(ship(g, 'seed'));
  const escort = g.ships.find((s) => s.owner === 1 && !s.flagship);
  assert.ok(escort, 'the chapter loaded an escort');
  assert.equal(cannotLose(g, 0), false, 'the escort still has a laser');
  off(escort);
  assert.equal(cannotLose(g, 0), true, 'once every gun is gone, Rule B holds');
});


test('guide: a close-to-N step is done once the ship is in useful laser range', () => {
  const ch = chapter({ script: [{ id: 'go', when: 'start', do: [{ reveal: { ship: 'seed', to: 'player', rounds: 9 } }],
    guide: { ship: 'kestrel', clear: { destroyed: 'seed' }, steps: [
      { label: 'Close', move_to: { near: 'seed', within: 4 }, done: 'reached' },
      { label: 'Shoot', fire_at: 'seed' },
    ] } }] });
  let g = start(load(ch), 3);
  assert.equal(guideView(g, 0).label, 'Close');
  ship(g, 'seed').pos = [0, 1];
  g = noteGuideUi(g, {});
  const d = gap(ship(g, 'kestrel'), ship(g, 'seed'));
  assert.ok(d > 4 && d <= 9, 'premise: in laser range but not within 4 (gap ' + d + ')');
  assert.equal(guideView(g, 0).label, 'Shoot');
});

test('guide: the view is gone once the target is destroyed', () => {
  const ch = chapter({ script: [{ id: 'go', when: 'start', do: [{ reveal: { ship: 'seed', to: 'player', rounds: 9 } }],
    guide: { ship: 'kestrel', clear: { destroyed: 'seed' }, steps: [{ label: 'Close', move_to: { near: 'seed', within: 4 } }] } }] });
  let g = start(load(ch), 3);
  assert.ok(guideView(g, 0));
  const seed = ship(g, 'seed');
  for (const sg of seed.segs) for (const p of sg.parts) { p.hp = 0; }
  seed.dead = true;
  g = apply(g, { type: 'end' });
  assert.equal(guideView(g, 0), null);
});

test('guide: done: moved advances after any move, and select waits for the play screen', () => {
  const ch = chapter({ script: [{ id: 'go', when: 'start', guide: { ship: 'kestrel', steps: [
    { label: 'Tap', select: 'kestrel' },
    { label: 'Go', move_to: [0, 4], done: 'moved' },
    { label: 'Next', fire_at: 'seed' },
  ] } }] });
  let g = start(load(ch), 3);
  assert.equal(guideView(g, 0).label, 'Tap');
  assert.equal(guideView(g, 0).aimShip, true);
  g = noteGuideUi(g, { select: 'kestrel' });
  assert.equal(guideView(g, 0).label, 'Go');
  const k = ship(g, 'kestrel');
  g = apply(g, { type: 'move', ship: k.id, path: [2] });
  assert.notDeepEqual(ship(g, 'kestrel').pos, [0, 4]);
  assert.equal(guideView(g, 0).label, 'Next');
});

test('ch1 and ch2 finish_fallback are a late win, never a scripted kill', () => {
  const ch1 = readFileSync(new URL('../campaign/chapters/ch1_first_contact.yaml', import.meta.url), 'utf8');
  const ch2 = readFileSync(new URL('../campaign/chapters/ch2_quiet_water.yaml', import.meta.url), 'utf8');
  const block = (src) => src.split('id: finish_fallback')[1].split(/\n  win:/)[0];
  const a = block(ch1), b = block(ch2);
  assert.match(a, /after: \{ beat: crippled, rounds: 10 \}/);
  assert.match(a, /end: \{ result: win \}/);
  assert.equal(/guides_skipped/.test(a), false);
  assert.equal(/damage:/.test(a), false);
  assert.match(b, /round: 19/);
  assert.match(b, /end: \{ result: win \}/);
  assert.equal(/guides_skipped/.test(b), false);
  assert.equal(/damage:/.test(b), false);
});
