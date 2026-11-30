// The new battle log (preview, behind Settings > "New battle log"). Design: the Design canvas
// "Shatkon: a terser battle log" (30 Nov 2026), from Ankur's "more terse and helpful".
// Writing rules for every line:
//   1. Outcome first, cause second ("Spur lost · Dot's laser").
//   2. Only news that changes your options: losses, kills, hits, sightings. Your own routine moves are left out.
//   3. A destroyed ship is one line, no list of parts inside it.
//   4. Say what it means ("slower", "fewer guns"), not which part broke.
//   5. Numbers as bars plus a value; names, not codes, where the game uses names.
//   6. Each thing once, in one place: the board for where, the ticker for the last turn, the panel for
//      the state, History for the past.
// Off (the default), nothing here runs and the game is exactly as before.
import { shipNamer } from './words.js';
import { matterLosses } from './report-lines.js';

export const NEWLOG_KEY = 'shatkon.newlog';
export function newLogOn() {
  try { return localStorage.getItem(NEWLOG_KEY) === 'on'; } catch (e) { return false; }
}

// what a lost part means for the player
const MEANS = { 'turret lost': 'fewer guns', 'engine lost': 'slower', 'sensor lost': 'half-blind', 'launcher lost': 'fewer missiles', 'core lost': 'core hit' };
const meaning = (lost) => [...new Set(matterLosses(lost).map((m) => MEANS[m] || m))];
const sameHex = (a, b) => Array.isArray(a) && Array.isArray(b) && a[0] === b[0] && a[1] === b[1];
const causeWord = (c) => String(c || 'hit').replace(/_/g, ' ');

// Who shot: the engine's "enemy fired" event ends on the hex it hit (it is told only when the shooter was seen).
function shooter(events, d, nm) {
  const f = events.find((e) => e.t === 'enemy_fire' && sameHex(e.end, d.at));
  return f ? nm(f.ship) : null;
}

// The digest: events → short items, most important first.
//   item: { kind: 'lost'|'kill'|'hurt'|'hit'|'seen', ship, name, rest, hull, mine, r }
export function digest(game, viewer, events) {
  const nm = shipNamer(game), items = [], done = new Set();
  const evs = events.filter((e) => viewer === 'all' || !e.seenBy || e.seenBy.includes(viewer));
  const own = (id) => { const s = game.ships.find((x) => x.id === id); return s && (viewer === 'all' ? s.owner === 0 : s.owner === viewer); };
  // losses and kills: one line each, cause from the last hit on that ship
  for (const e of evs.filter((x) => x.t === 'destroyed')) {
    if (done.has(e.ship)) continue; done.add(e.ship);
    const last = [...evs].reverse().find((x) => (x.t === 'damage' || x.t === 'hit') && x.ship === e.ship);
    const by = last ? shooter(evs, last, nm) : null;
    const how = last ? (by ? by + '’s ' + causeWord(last.cause) : causeWord(last.cause) + (own(e.ship) && last.t === 'damage' ? ', from fog' : '')) : '';
    items.push({ kind: own(e.ship) ? 'lost' : 'kill', ship: e.ship, name: nm(e.ship) + (e.flagship ? ' ★' : ''), rest: own(e.ship) ? 'lost' + (how ? ' · ' + how : '') : 'destroyed', mine: own(e.ship), r: e.r });
  }
  // hits that did not destroy: one line per ship, the latest hull, what it means
  const byShip = new Map();
  for (const e of evs) if ((e.t === 'damage' || e.t === 'hit') && !done.has(e.ship)) { if (!byShip.has(e.ship)) byShip.set(e.ship, []); byShip.get(e.ship).push(e); }
  for (const [id, rows] of byShip) {
    const last = rows[rows.length - 1], mine = rows[0].t === 'damage';
    const m = [...new Set(rows.flatMap((r) => meaning(r.lost)))];
    if (rows.some((r) => r.wrecked)) m.unshift('a section wrecked');
    const by = mine ? shooter(evs, last, nm) : null;
    const said = m.length ? m.join(', ') : !mine && rows.every((r) => !r.hits) ? 'no damage' : 'hit';
    items.push({ kind: mine ? 'hurt' : 'hit', ship: id, name: nm(id), hull: last.hull != null ? last.hull : null,
      rest: said + (by ? ' \u00b7 ' + by + '\u2019s ' + causeWord(last.cause) : ''), mine, r: last.r });
  }
  // sightings of ships (mines, missiles and the rest stay on the board)
  for (const e of evs.filter((x) => x.t === 'sighted' && x.kind === 'ship')) {
    if (items.some((i) => i.ship === e.id && i.kind === 'seen')) continue;
    items.push({ kind: 'seen', ship: e.id, name: nm(e.id), rest: 'seen' + (e.why && e.why.by ? ' by ' + nm(e.why.by) : ''), mine: false, r: e.r });
  }
  const order = { lost: 0, kill: 1, hurt: 2, hit: 3, seen: 4 };
  return items.sort((a, b) => order[a.kind] - order[b.kind]);
}

// Hits dealt and taken in a set of events (counted from what the viewer was told).
export function tally(events, viewer) {
  let dealt = 0, taken = 0;
  for (const e of events) {
    if (viewer !== 'all' && e.seenBy && !e.seenBy.includes(viewer)) continue;
    if (e.t === 'hit') dealt += e.hits || 0;
    if (e.t === 'damage') taken += e.hits || 0;
  }
  return { dealt, taken };
}

// History: the whole visible log, a digest per round, newest round first.
export function rounds(game, viewer, feed) {
  const by = new Map();
  for (const e of feed) { const r = e.r || 1; if (!by.has(r)) by.set(r, []); by.get(r).push(e); }
  return [...by.keys()].sort((a, b) => b - a).map((r) => ({ r, items: digest(game, viewer, by.get(r)), ...tally(by.get(r), viewer) }));
}

// What a ship can still do, as pips, from the parts the viewer can see.
const KINDS = [['laser', 'Lasers', /laser/], ['engine', 'Engines', /engine|drive|afterburner/], ['shield', 'Shields', /shield/], ['sensor', 'Sensors', /sensor/], ['launcher', 'Launchers', /launcher/]];
export function abilities(vx) {
  if (!vx || !vx.segs || !vx.segs.some((sg) => sg.parts)) return null;
  const out = [];
  for (const [, label, re] of KINDS) {
    let have = 0, all = 0;
    for (const sg of vx.segs) for (const p of sg.parts || []) if (re.test(p.t)) { all++; if (p.hp > 0 && !sg.wrecked) have++; }
    if (all) out.push({ label, have, all });
  }
  return out;
}

// One meaning sentence for the short card.
export function cardSentence(items, ab) {
  const it = items[0];
  const bits = [];
  if (it && it.rest && !/^(hit|seen)$/.test(it.rest)) bits.push(it.rest.charAt(0).toUpperCase() + it.rest.slice(1) + '.');
  if (ab) {
    const l = ab.find((a) => a.label === 'Lasers');
    if (l) bits.push(l.have === 0 ? 'It can’t fire.' : l.have === l.all ? (l.all > 1 ? 'All ' + l.all + ' lasers still work.' : 'Its laser still works.') : l.have + ' of ' + l.all + ' lasers left.');
  }
  return bits.join(' ');
}
