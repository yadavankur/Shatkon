// When a chapter or game ends, the take-the-win card and other play-time popups must come off the page.
import test from 'node:test';
import assert from 'node:assert/strict';
import { closePlayCards, PLAY_CARD_IDS } from '../ui/overlays.js';

function fakeDoc(ids, aimed = []) {
  const nodes = new Map();
  const all = [];
  const make = (id, className = '') => {
    const el = { id, className, removed: false, classList: { remove(c) { el.className = el.className.split(/\s+/).filter((x) => x !== c).join(' '); } }, remove() { el.removed = true; nodes.delete(id); } };
    nodes.set(id, el); all.push(el); return el;
  };
  for (const id of ids) make(id);
  for (const id of aimed) make(id, 'teach-aim');
  return {
    getElementById: (id) => nodes.get(id) || null,
    querySelectorAll: (sel) => (sel === '.teach-aim' ? all.filter((n) => n.className.split(/\s+/).includes('teach-aim')) : []),
    nodes, all,
  };
}

test('closePlayCards removes the win-now card, the teach popup and the empty-turn nag', () => {
  const doc = fakeDoc(PLAY_CARD_IDS);
  closePlayCards(doc);
  for (const id of PLAY_CARD_IDS) assert.equal(doc.getElementById(id), null);
});

test('closePlayCards clears the teach highlight and leaves other elements alone', () => {
  const doc = fakeDoc(['winnow', 'help'], ['cp']);
  closePlayCards(doc);
  assert.equal(doc.getElementById('winnow'), null);
  assert.ok(doc.getElementById('help'));
  assert.equal(doc.nodes.get('cp').className, '');
});
