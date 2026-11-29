// Play-time cards that sit on the page (the "take the win" offer, teach popups, the empty-turn nag).
// They must come down when the game ends so they don't cover "You win!".
export const PLAY_CARD_IDS = ['winnow', 'teachpop', 'endask'];
export function closePlayCards(doc = document) {
  if (!doc) return;
  for (const id of PLAY_CARD_IDS) { const el = doc.getElementById(id); if (el) el.remove(); }
  if (doc.querySelectorAll) doc.querySelectorAll('.teach-aim').forEach((n) => n.classList.remove('teach-aim'));
}
