// Desktop keyboard controls: the pure bits (no screen, no game state), so they can be tested.
// Everything here works in what the player SEES on the screen. The board is drawn flipped for the player
// whose seat is at the top (FL = -1 in ui/board.js), so "up" and "left" are worked out from the picture.
//
// The hexes are pointy-topped, so no neighbour sits straight above or below a hex. "Up" therefore means the hex
// two rows ahead (an up-left step then an up-right step), and "up-left" / "up-right" mean the one-step diagonals.

// A hex's place on screen, in hex units: x grows to the right, y grows downward (same shape as ui/board.js).
export const screen = (c, FL = 1) => [FL * (c[0] + c[1] / 2), FL * 1.5 * c[1]];

// How far a key moves a ship, as an axial [q, r] offset from its position. Shift+Left/Right are the sideways steps.
const BASE = {
  ArrowUp: [1, -2],        // straight up the screen: two rows
  ArrowDown: [-1, 2],      // straight down the screen: two rows
  ArrowLeft: [0, -1],      // up and to the left: one step
  ArrowRight: [1, -1],     // up and to the right: one step
  ShiftArrowLeft: [-1, 0], // sideways, one step
  ShiftArrowRight: [1, 0],
};
export function arrowOffset(key, shift, FL = 1) {
  const b = BASE[(shift && (key === 'ArrowLeft' || key === 'ArrowRight') ? 'Shift' : '') + key];
  return b ? [FL * b[0], FL * b[1]] : null;
}
// The move a key asks for among a ship's legal moves ({ at, path }), or null when it is not legal right now.
// A move that has to go the long way round something in the way is not what the key says, so it is refused.
export const hexDist = (a) => (Math.abs(a[0]) + Math.abs(a[1]) + Math.abs(a[0] + a[1])) / 2;
export function pickMove(reach, pos, offset) {
  if (!offset) return null;
  const to = [pos[0] + offset[0], pos[1] + offset[1]];
  const r = reach.find((x) => x.at[0] === to[0] && x.at[1] === to[1]);
  return r && r.path.length === hexDist(offset) ? r : null;
}

// Left to right as drawn (ties: top to bottom, then by name so the order is always the same).
const byScreen = (FL, pt) => (a, b) => {
  const [ax, ay] = pt(a), [bx, by] = pt(b);
  return ax - bx || ay - by || String(a.id || '').localeCompare(String(b.id || ''));
};
export function shipsLeftToRight(ships, FL = 1) {
  const mid = (x) => { const p = x.cells.map((c) => screen(c, FL)); return [p.reduce((n, q) => n + q[0], 0) / p.length, p.reduce((n, q) => n + q[1], 0) / p.length]; };
  return ships.slice().sort(byScreen(FL, mid));
}
// Target hexes ({ at, ... }) left to right as drawn.
export function targetsLeftToRight(targets, FL = 1) {
  return targets.slice().sort(byScreen(FL, (t) => screen(t.at, FL)));
}
// The next (dir = 1, the W key) or previous (dir = -1, the Q key) place in a list, wrapping round.
// Nothing chosen yet: W takes the first, Q the last.
export function cycleIndex(len, cur, dir) {
  if (!len) return -1;
  if (cur < 0) return dir > 0 ? 0 : len - 1;
  return (cur + dir + len) % len;
}
