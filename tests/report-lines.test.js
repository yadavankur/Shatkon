// The slim impact report: one line per ship, no parts list when a ship or section is gone.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../engine/index.js';
import { loadBoard } from '../tools/boards.mjs';
import { camp, readYaml } from '../campaign/tools/lib.mjs';
import { matterLosses, summarizeShip, reportLines } from '../ui/report-lines.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
function chapterRules(id) {
  const campaignDoc = camp('campaign.yaml'), shipsDoc = camp('ships.yaml');
  let progress = E.newCampaign(campaignDoc);
  for (const node of campaignDoc.campaign.nodes) {
    if (!node.file) continue;
    const chDoc = camp(node.file);
    if (chDoc.chapter.id === id) {
      const world = readYaml(path.join(root, 'rules', chDoc.chapter.world || 'world_v0.4.yaml'));
      return E.buildChapter({ world, map: camp(chDoc.chapter.map), ships: shipsDoc, chapter: chDoc, campaign: campaignDoc, progress }).rules;
    }
    progress = E.applyResult(progress, chDoc, { script: { result: 'win', flags: {} }, ships: [], winner: 0 });
  }
  throw new Error('no chapter ' + id);
}

test('only losses that matter are called out; shields and armour stay off the one line', () => {
  assert.deepEqual(matterLosses(['shield down', 'shield down', 'armour damaged', 'sensor destroyed', 'laser destroyed']), ['sensor lost', 'turret lost']);
  assert.deepEqual(matterLosses(['armour destroyed', 'segment wrecked']), []);
});

test('one line per ship in story uses names, and a destroyed ship does not list its parts', () => {
  const g = E.start(chapterRules('ch1'), 1);
  const kite = g.ships.find((s) => s.name === 'kite'), finch = g.ships.find((s) => s.name === 'finch');
  const lines = reportLines(g, [
    { t: 'damage', ship: kite.id, seg: 0, hits: 1, lost: ['sensor destroyed'], hull: 73, seenBy: [0] },
    { t: 'damage', ship: kite.id, seg: 0, hits: 1, lost: ['armour damaged'], hull: 73, seenBy: [0] },
    { t: 'damage', ship: finch.id, seg: 0, hits: 4, lost: ['sensor destroyed', 'engine destroyed', 'core destroyed', 'segment wrecked'], hull: 0, wrecked: true, seenBy: [0] },
  ]);
  assert.equal(lines.length, 2);
  assert.equal(lines[0].line, 'Kite: sensor lost, hull 73%');
  assert.equal(lines[1].line, 'Finch was destroyed');
  assert.equal(lines[1].dead, true);
  assert.equal(lines[1].hull, null);
  assert.equal(lines[1].hullUnknown, false);
  assert.deepEqual(lines[1].losses, []);
  assert.ok(!/sensor|engine|core|1b|1c/.test(lines[1].line));
});

test('a wrecked section just says so, with no list of the parts inside it', () => {
  const g = E.start(chapterRules('ch1'), 1);
  const wren = g.ships.find((s) => s.name === 'wren');
  const s = summarizeShip(g, [{ t: 'damage', ship: wren.id, seg: 0, hits: 2, lost: ['sensor destroyed', 'engine destroyed', 'segment wrecked'], hull: 17, wrecked: true, seenBy: [0] }], wren.id);
  assert.equal(s.line, 'Wren: section 1 wrecked, hull 17%');
  assert.ok(!/sensor|engine/.test(s.line));
});

test('a 1v1 (skirmish) line keeps ship codes, and is the same slim shape', () => {
  const { rules } = loadBoard('01_first_light');
  const g = E.start(rules, 1);
  const you = g.ships.find((s) => s.owner === 0 && s.flagship);
  const lines = reportLines(g, [{ t: 'damage', ship: you.id, seg: 1, hits: 1, lost: ['laser destroyed'], hull: 80, seenBy: [0] }]);
  assert.equal(lines.length, 1);
  assert.match(lines[0].line, /^[12][a-z]: turret lost, hull 80%$/);
  assert.ok(!/laser destroyed|armour/.test(lines[0].line));
});

test('an enemy you have only located does not reveal its hull on the report line', () => {
  const g = E.start(chapterRules('ch1'), 1);
  const seed = g.ships.find((s) => s.name === 'seed');
  const located = { mine: false, tier: 2, hull: null, segs: [{ parts: null }, { parts: null }] };
  const s = summarizeShip(g, [{ t: 'hit', ship: seed.id, seg: 0, hits: 1, lost: [], hull: 100, cause: 'laser', seenBy: [0] }], seed.id, located);
  assert.equal(s.line, 'Seed: hull unknown');
  assert.equal(s.hull, null);
  assert.equal(s.hullUnknown, true);
  assert.ok(!/100/.test(s.line));
});

test('a scanned enemy may show the hull you actually know', () => {
  const g = E.start(chapterRules('ch1'), 1);
  const seed = g.ships.find((s) => s.name === 'seed');
  const scanned = { mine: false, tier: 3, hull: 80, segs: [{ parts: [{ t: 'core', hp: 1, max: 1 }] }] };
  const s = summarizeShip(g, [{ t: 'hit', ship: seed.id, seg: 0, hits: 1, lost: [], hull: 80, cause: 'laser', seenBy: [0] }], seed.id, scanned);
  assert.equal(s.line, 'Seed: hull 80%');
  assert.equal(s.hullUnknown, false);
});
