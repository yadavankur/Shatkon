// The turn loop: start a turn, apply one action, end a turn, run the flight phase.
// apply() never changes the state it is given; it returns a new one.

import { Illegal, no, current, emit } from './state.js';
import { refreshSight } from './detect.js';
import { checkWin } from './damage.js';
import { doMove, doFire, doLaunch, doScan, doDetonate, thrustIncome, shipIncome, bankCap } from './actions.js';
import { runFlight } from './flight.js';
import { scoreObjective, markObjective, limitWinner } from './objective.js';
import { hashState, actionText } from './codec.js';
import { reach } from './query.js';
import { afterAction, onTurnStart, checkLocked, doJoin } from './script.js';
import { doCastle } from './castle.js';
import { vanishAtTurnStart } from './vanish.js';

export function startTurn(state) {
  const p = current(state), pl = state.players[p], R = state.rules;
  vanishAtTurnStart(state, p);   // wrecked segments that have been grey for a whole move are gone (engine/vanish.js)
  pl.cp = Math.min(pl.cpBank, R.cp.bankCap) + R.cp.perTurn;
  // with a fixed order, the side that moves second may get extra points on its first turn (turns.command_points.second_player_round_1_bonus)
  if (state.round === 1 && R.cp.secondBonus && p === state.order[state.order.length - 1]) pl.cp += R.cp.secondBonus;
  // each ship: what it banked (up to its bank cap) plus 1 thrust from each of its working engines
  for (const s of state.ships) if (s.owner === p && !s.dead) s.thrust = Math.min(s.thrust || 0, bankCap(state, s)) + shipIncome(state, s);
  pl.moved = {};
  for (const s of state.ships) if (s.owner === p) { s.used = {}; s.turnStart = s.pos.slice(); }
  pl.turnSeq = state.seq;       // events before this happened while the player was away
  state.pending = [];
  state.pre = hashState(state);
}

export function begin(state) {
  refreshSight(state);
  startTurn(state);
  return state;
}

function closeTurn(state, rec) {
  rec.post = hashState(state);
  state.lastTurn = rec;
  state.history.push(rec);
}

function endTurn(state) {
  const p = current(state), pl = state.players[p], R = state.rules;
  pl.cpBank = Math.min(pl.cp, R.cp.bankCap);
  pl.readSeq = state.seq;       // everything up to here the player has watched happen
  const rec = { round: state.round, player: p, actions: state.pending.slice(), pre: state.pre };
  markObjective(state, p);
  if (state.turn === 0) state.turn = 1;
  else {
    runFlight(state);
    if (state.phase === 'play') {
      state.round++;
      if (R.firstPlayer !== 'fixed') state.order = [state.order[1], state.order[0]];
      state.turn = 0;
      for (const s of state.ships) s.flares = s.flares.filter((f) => f.until >= state.round);
      for (const id of Object.keys(state.lit)) if (state.lit[id] < state.round) delete state.lit[id];
      if (state.round > R.turnLimit) {
        state.phase = 'over';
        state.winner = limitWinner(state);
        emit(state, { t: 'game_over', winner: state.winner, by: 'turn_limit' }, state.players.map((_, i) => i));
      }
    }
  }
  if (state.phase === 'play') scoreObjective(state, current(state));   // held the beacon through the other side's turn?
  if (state.phase === 'play') { refreshSight(state); startTurn(state); }
  if (state.phase === 'play' && state.script) onTurnStart(state);   // story scripts: dooms, forced orders, turn triggers
  closeTurn(state, rec);
}

// movement.min_move (off unless the world file sets it): each turn a fleet must move at least this
// many hexes in all (a number), or spend this share of the thrust its engines made this turn ("50%").
// Returns what is still owed; nothing is owed once no ship can move any further.
export function moveOwed(state) {
  const need = state.rules.move.minMove;
  if (!need) return 0;
  const p = current(state), pl = state.players[p], ships = state.ships.filter((x) => x.owner === p);
  const pct = typeof need === 'string' && need.endsWith('%');
  const done = ships.reduce((n, x) => n + (pl.moved[x.id] || 0) * (pct ? x.segs.length : 1), 0);
  const owed = (pct ? Math.ceil((thrustIncome(state, p) * parseFloat(need)) / 100) : Number(need)) - done;
  return owed > 0 && ships.some((x) => !x.dead && reach(state, x.id).length) ? owed : 0;
}

const DO = { move: doMove, fire: doFire, launch: doLaunch, scan: doScan, detonate: doDetonate, graft: doJoin, dock: doJoin };

export function apply(state, action) {
  if (state.phase !== 'play') no('the game is over');
  if (!action || (action.type !== 'end' && action.type !== 'castle' && !DO[action.type])) no('unknown action');
  const { rules, ...rest } = state;
  const s = structuredClone(rest);
  s.rules = rules;
  s.events = [];
  s.flight = null;   // the flight replay, filled in by the flight phase
  const rec = { round: s.round, player: current(s), pre: s.pre };
  if (s.script) checkLocked(s, action);
  // free castle (engine/castle.js): costs nothing, only before the side's first action
  if (action.type === 'castle') doCastle(s, current(s), action.at);
  if (rules.move.minMove && action.type !== 'move' && action.type !== 'castle' && moveOwed(s) > 0 && (action.type === 'end' || s.players[current(s)].cp - (rules.cost[action.type] || 0) < rules.cost.move))
    no('your fleet must move first: the rules make every fleet move each turn');
  if (action.type !== 'end' && action.type !== 'castle') DO[action.type](s, action);
  s.pending.push(actionText(action));
  refreshSight(s);
  if (s.script && action.type !== 'end') afterAction(s);
  checkWin(s);
  if (s.phase === 'over') { rec.actions = s.pending.slice(); closeTurn(s, rec); }
  else if (action.type === 'end') endTurn(s);
  return s;
}

// Same as apply, but reports a refusal instead of throwing.
export function attempt(state, action) {
  try { return { ok: true, state: apply(state, action) }; }
  catch (e) { if (e instanceof Illegal) return { ok: false, why: e.message, state }; throw e; }
}
