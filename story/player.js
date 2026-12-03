// SHATKON story cutscene player.
// export loadStory(baseUrl = "story/"), playScene(sceneId, mountEl, opts), preloadScenes(ids)
import {
  state, loadStory as coreLoad, ensureLoaded, getScene, charId, character, portraitUrl, displayName,
  stageUrl, stageFocus, stageIsMap, shipInfo, preloadImage, prefersReducedMotion, sleep, resolveUrl, injectCss,
} from './core.js';

export function loadStory(baseUrl = 'story/') { return coreLoad(baseUrl); }

const SPEED_MS = { slow: 45, normal: 24, instant: 0 }; // ms per character
const FX_MS = { shake: 450, flash: 380, glitch: 600, fade_out: 800 };

function el(tag, cls, parent, attrs) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (attrs) for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
}

// Deterministic hex glyph strip for a Weave line (seeded by its text).
function glyphSvg(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  const rnd = () => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
  const n = 5, R = 26, gap = 70, W = gap * n, H = 80;
  const corner = (cx, cy, i, r = R) => { const a = (Math.PI / 180) * (60 * i - 30); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  let out = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">`;
  for (let g = 0; g < n; g++) {
    const cx = gap / 2 + g * gap, cy = H / 2;
    const pts = [0, 1, 2, 3, 4, 5].map((i) => corner(cx, cy, i).map((v) => v.toFixed(1)).join(',')).join(' ');
    let d = '';
    const strokes = 2 + Math.floor(rnd() * 3);
    for (let s = 0; s < strokes; s++) {
      const a = Math.floor(rnd() * 6), b = (a + 2 + Math.floor(rnd() * 3)) % 6;
      const [x1, y1] = corner(cx, cy, a, R * 0.78), [x2, y2] = corner(cx, cy, b, R * 0.78);
      d += `M${x1.toFixed(1)} ${y1.toFixed(1)}L${cx} ${cy}L${x2.toFixed(1)} ${y2.toFixed(1)}`;
    }
    if (rnd() > 0.5) d += `M${cx - 4} ${cy}a4 4 0 1 0 8 0a4 4 0 1 0 -8 0`;
    out += `<g class="sk-g" style="animation-delay:${(g * 0.18).toFixed(2)}s"><polygon points="${pts}"/><path d="${d}"/></g>`;
  }
  return out + '</svg>';
}

function collectUrls(scene) {
  const urls = new Set();
  const addStage = (id) => { const u = stageUrl(id); if (u) urls.add(u); };
  const addLine = (ln) => {
    if (ln.stage) addStage(ln.stage);
    if (ln.overlay) urls.add(resolveUrl(ln.overlay));
    if (ln.memory) urls.add(resolveUrl(ln.memory));
    if (ln.frame) urls.add(resolveUrl('img/memories/frame_gold.webp'));
    if (ln.anchor_reveal) urls.add(resolveUrl(ln.anchor_reveal.img));
    if (ln.teacher) { const u = portraitUrl(ln.teacher, ln.expression || 'neutral'); if (u) urls.add(u); }
    if (ln.show_ship) urls.add(shipInfo(ln.show_ship).img);
    if (ln.speaker && ln.speaker !== 'narrator') {
      const ids = ln.speaker === 'captain' ? ['captain_a', 'captain_b'] : [ln.speaker];
      for (const id of ids) { const u = portraitUrl(id, ln.expression || 'neutral'); if (u) urls.add(u); }
    }
    if (ln.via === 'comms') addStage('comms_screen');
  };
  addStage(scene.stage);
  for (const c of scene.cast || []) {
    const ids = c.id === 'captain' ? ['captain_a', 'captain_b'] : [c.id];
    for (const id of ids) { const u = portraitUrl(id, c.expression || 'neutral'); if (u) urls.add(u); }
  }
  (scene.lines || []).forEach(addLine);
  for (const o of (scene.choice && scene.choice.options) || []) (o.then || []).forEach(addLine);
  return [...urls];
}

export async function preloadScenes(ids = []) {
  await ensureLoaded();
  const scenes = await Promise.all(ids.map((id) => getScene(id)));
  await Promise.all(scenes.flatMap((s) => collectUrls(s).map(preloadImage)));
}

export async function playScene(sceneId, mountEl, opts = {}) {
  if (!mountEl) throw new Error('[sk-story] playScene needs a mount element');
  await ensureLoaded();
  injectCss();
  const scene = await getScene(sceneId);
  const o = { captain: 'captain_a', textSpeed: 'normal', skippable: true, ...opts };
  const reduced = prefersReducedMotion();
  const speed = reduced ? 0 : (SPEED_MS[o.textSpeed] ?? SPEED_MS.normal);
  const fast = o.textSpeed === 'instant';
  // Load what the first frame needs; the rest streams in the background.
  await Promise.all([preloadImage(stageUrl(scene.stage)), ...(scene.cast || []).map((c) => preloadImage(portraitUrl(charId(c.id, o.captain), c.expression || 'neutral')))]);
  collectUrls(scene).forEach(preloadImage);

  // ----------------------------------------------------------------- DOM
  let restorePos = null;
  if (getComputedStyle(mountEl).position === 'static') { restorePos = mountEl.style.position; mountEl.style.position = 'relative'; }
  const root = el('div', 'sk-story sk-story-root', mountEl, { role: 'dialog', 'aria-label': 'Story scene', tabindex: '-1', 'data-scene': scene.id });
  const stage = el('div', 'sk-stage', root);
  const bgA = el('div', 'sk-bg', stage), bgB = el('div', 'sk-bg', stage);
  el('div', 'sk-vignette', stage);
  const mapgrid = el('div', 'sk-mapgrid', root);
  const memoriesEl = el('div', 'sk-memories', root);
  const overlaysEl = el('div', 'sk-overlays', root);
  const teacherEl = el('div', 'sk-teacher', root); const teacherImg = el('img', '', teacherEl, { alt: '' });
  const timecueEl = el('div', 'sk-timecue', root);
  const ship = el('figure', 'sk-ship', root); const shipImg = el('img', '', ship, { alt: '' }); const shipCap = el('figcaption', '', ship);
  const castEl = el('div', 'sk-cast', root);
  const comms = el('div', 'sk-comms', root); comms.style.backgroundImage = `url("${stageUrl('comms_screen')}")`;
  const commsTag = el('div', 'sk-tag', comms); const screen = el('div', 'sk-screen', comms); const commsImg = el('img', '', screen, { alt: '' });
  const glyphs = el('div', 'sk-glyphs', root); const weaveImg = el('img', 'sk-weave', glyphs, { alt: '' }); const glyphStrip = el('div', '', glyphs);
  const fx = el('div', 'sk-fx', root);
  const box = el('div', 'sk-box', root); const nameEl = el('div', 'sk-name', box); const textEl = el('div', 'sk-text', box); el('div', 'sk-next', box, { 'aria-hidden': 'true' }).textContent = '▸';
  const choiceEl = el('div', 'sk-choice', root); choiceEl.hidden = true;
  const live = el('div', 'sk-live', root, { 'aria-live': 'polite', role: 'log', 'aria-atomic': 'false' });
  // Short landscape screens fit the ship above the dialogue box: tell the CSS how tall the box is right now.
  let boxWatch = null;
  if (typeof ResizeObserver === 'function') {
    boxWatch = new ResizeObserver(() => { const h = box.offsetHeight; if (h) root.style.setProperty('--sk-boxh', `${h}px`); });
    boxWatch.observe(box);
  }
  let skipBtn = null;
  if (o.skippable !== false) { skipBtn = el('button', 'sk-skip', root, { type: 'button', 'aria-label': 'Skip scene' }); skipBtn.textContent = 'Skip ▸▸'; }

  // ------------------------------------------------------------- state
  let skipped = false, finishTyping = null, advanceWaiter = null, inChoice = false, frontBg = bgA, curStage = null;
  const slots = new Map(); // side -> { id, el, img }
  function slot(side) {
    if (!slots.has(side)) {
      const e = el('div', `sk-por sk-${side}`, castEl); const img = el('img', '', e, { alt: '' });
      slots.set(side, { id: null, el: e, img });
    }
    return slots.get(side);
  }
  function putOnSide(side, id, expression) {
    const s = slot(side); s.id = id;
    const u = portraitUrl(id, expression || 'neutral');
    if (u && s.img.getAttribute('src') !== u) s.img.src = u;
    s.img.alt = displayName(id);
    s.el.classList.toggle('sk-shown', !!u);
  }
  for (const c of scene.cast || []) putOnSide(c.side || 'left', charId(c.id, o.captain), c.expression || 'neutral');

  // --- overlays and the floating teacher (new in build 108, for the ch4b montage/sim) ---
  let activeTeacher = null;
  const overlayTimers = new Set();
  function showOverlay(img, slot, mode) {
    // A 'live' overlay is a memory that arrives exactly where its owner will
    // stand when the scene goes live: the right-side portrait box, same image,
    // same mirror, same dimmed filter (see .sk-ov-live in core.js). It stays
    // like a stick fragment; the flip hides it and brings the live portrait
    // on in the same tick, so the face never moves.
    if (mode === 'live') {
      let d = overlaysEl.querySelector('.sk-ov-live');
      if (!d) { d = el('div', 'sk-ov sk-ov-live', overlaysEl); el('img', '', d, { alt: '' }); }
      const im = d.querySelector('img');
      const u = resolveUrl(img);
      if (im.getAttribute('src') !== u) im.src = u;
      d.classList.remove('sk-gone', 'sk-fly', 'sk-stick');
      d.classList.add('sk-shown');
      return;
    }
    const n = Math.max(1, Math.min(6, slot || 1));
    let d = overlaysEl.querySelector(`.sk-ov-${n}`);
    if (!d) {
      d = el('div', `sk-ov sk-ov-${n}`, overlaysEl); el('img', '', d, { alt: '' });
      // A stuck fragment can be tapped to look closer; tapping it must not advance the scene.
      d.addEventListener('click', (e) => { e.stopPropagation(); d.classList.toggle('sk-focus'); });
    }
    const im = d.querySelector('img');
    const u = resolveUrl(img);
    if (im.getAttribute('src') !== u) im.src = u;
    d.classList.remove('sk-gone', 'sk-fly', 'sk-stick');
    void d.offsetWidth; // restart the fly-in when a slot is reused for a new face
    if (mode === 'fly') {
      // A slot reused for the next face must not be hidden by the previous
      // face's fade timer: clear it when the slot is re-shown.
      if (d._flyTimer) { clearTimeout(d._flyTimer); overlayTimers.delete(d._flyTimer); d._flyTimer = null; }
      d.classList.add('sk-fly');
      const t = setTimeout(() => { d.classList.add('sk-gone'); overlayTimers.delete(t); d._flyTimer = null; }, 2600);
      d._flyTimer = t; overlayTimers.add(t);
    } else {
      if (d._flyTimer) { clearTimeout(d._flyTimer); overlayTimers.delete(d._flyTimer); d._flyTimer = null; }
      d.classList.add('sk-stick');
    }
    d.classList.add('sk-shown');
  }
  function hideOverlays() { for (const t of overlayTimers) clearTimeout(t); overlayTimers.clear(); overlaysEl.querySelectorAll('.sk-ov').forEach((d) => d.classList.remove('sk-shown', 'sk-focus')); memoriesEl.textContent = ''; }
  // --- the life-flash montage (build 114) ---
  // anchor_reveal: Nanda's memory appears in the exact box her live portrait
  // will use (the 'live' overlay above), first as a soft oval around her face,
  // then opening out to her whole figure over `ms`. It is the same picture in
  // the same box the whole time, so when the mask is gone the frame is the live
  // portrait, pixel for pixel. It does not wait: the memories run meanwhile.
  let revealRaf = 0;
  function anchorReveal(a) {
    showOverlay(a.img, 1, 'live');
    const d = overlaysEl.querySelector('.sk-ov-live');
    d.classList.add('sk-anchor');
    const [fx_, fy] = a.focus || [0.5, 0.3];
    const at = `${(fx_ * 100).toFixed(1)}% ${(fy * 100).toFixed(1)}%`;
    const setMask = (r) => {
      const m = `radial-gradient(ellipse ${r.toFixed(1)}% ${(r * 0.78).toFixed(1)}% at ${at}, #000 55%, transparent 100%)`;
      d.style.webkitMaskImage = m; d.style.maskImage = m;
    };
    const clear = () => { d.style.webkitMaskImage = ''; d.style.maskImage = ''; revealRaf = 0; };
    const ms = a.ms || 5000, r0 = 13, r1 = 240;
    if (reduced || fast || skipped) { clear(); return; }
    const t0 = performance.now();
    // Slow at first (just her face for a while), then opening faster to the whole figure.
    const ease = (t) => Math.pow(t, 2.2);
    setMask(r0);
    const step = (now) => {
      const t = Math.min(1, (now - t0) / ms);
      if (t >= 1 || skipped || !root.isConnected) { clear(); return; }
      setMask(r0 + (r1 - r0) * ease(t));
      revealRaf = requestAnimationFrame(step);
    };
    revealRaf = requestAnimationFrame(step);
  }
  // memory: one frame of her life, blurring in and out over the left and centre.
  // It lives 1.7 times its own beat, so it is still blurring away while the next
  // one arrives; the scene shortens each beat, so the pace speeds up.
  let memCount = 0;
  function showMemory(ln) {
    const ms = ln.ms || 1000;
    const d = el('div', 'sk-mem', memoriesEl); const im = el('img', '', d, { alt: '' }); im.src = resolveUrl(ln.memory);
    if (ln.shake) d.classList.add('sk-chaos');
    if (ln.frame) {
      d.classList.add('sk-framed');
      d.style.borderImageSource = `url("${resolveUrl('img/memories/frame_gold.webp')}")`;
      // a few degrees of tilt, alternating, so the framed memories don't sit in a neat row
      const tilts = [-3.8, 3.2, -2.5, 4.0, -3.3, 2.6];
      d.style.setProperty('--sk-tilt', `${tilts[memCount % tilts.length]}deg`);
    }
    const jit = [[0, 0], [2, -1.5], [-1.5, 1.5], [1.5, 1], [-1, -1], [0.5, 0.5]][memCount++ % 6];
    d.style.setProperty('--sk-mx', `${jit[0]}cqw`); d.style.setProperty('--sk-my', `${jit[1]}cqh`);
    const life = Math.round(ms * 1.7);
    d.style.setProperty('--sk-mem-d', `${life}ms`);
    if (reduced) setTimeout(() => d.classList.add('sk-mem-out'), ms);
    const t = setTimeout(() => { d.remove(); overlayTimers.delete(t); }, reduced ? ms + 450 : life + 50);
    overlayTimers.add(t);
    return ms;
  }
  // anchor_beat: everything except Nanda fades away; the shake and blur stop, and
  // she eases down to the idle portrait's light, so the flip that follows is
  // invisible on her. Lasts `ms` (about a second).
  async function anchorBeat(ms) {
    root.classList.add('sk-anchoronly');
    await pause(ms || 1000);
  }
  function showTeacher(id, expression, anchor) {
    activeTeacher = id;
    const u = portraitUrl(id, expression || 'neutral');
    if (u) teacherImg.src = u;
    teacherImg.alt = displayName(id);
    // A grounded teacher stays grounded: the anchor only changes when a
    // teacher line names one, so the real ORES stays bottom-anchored when a
    // later teacher line switches her expression for the sim.
    if (anchor) teacherEl.classList.toggle('sk-grounded', anchor === 'bottom');
    teacherEl.classList.add('sk-shown');
  }
  function hideTeacher() { activeTeacher = null; teacherEl.classList.remove('sk-shown'); }
  // Clear the side portraits: the cast leaves the stage entirely. A later
  // speaker line can still bring someone back on (sayLine finds a free side).
  function hideCast() { for (const s of slots.values()) { s.id = null; s.el.classList.remove('sk-shown', 'sk-speaking'); } }
  function setBlur(on) { root.classList.toggle('sk-panic', !!on); }

  // The montage-to-memory flip: the stuck Nanda fragment is the one she remembers.
  // The blur and shake do NOT snap off: the root gains .sk-settle, so for about a
  // second the tremble decays and the blur fades (CSS transition) while the stage
  // crossfades, Nanda comes on live and the time cue shows. Only then are the panic
  // classes removed, so the live scene is steady and calm by contrast.
  // The memory Nanda is a 'live' overlay: same image, same right-side portrait
  // box, same mirror and dimmed filter as the live portrait. Hiding it and
  // bringing her on live happen in the same tick below, with no paint between
  // them, so she never moves — only the stage changes behind her.
  async function doFlip(f) {
    if (root.classList.contains('sk-anchoronly')) { await flipFromBeat(f); return; }
    root.classList.add('sk-settle');
    const settleTimer = setTimeout(() => root.classList.remove('sk-panic', 'sk-settle'), 1100);
    hideOverlays();
    if (f.stage) setStage(f.stage);
    if (f.character) putOnSide(f.side || 'right', charId(f.character, o.captain), f.expression || 'smile');
    await showCue(f.cue);
    clearTimeout(settleTimer);
    root.classList.remove('sk-panic', 'sk-settle');
    await pause(500);
  }
  async function showCue(cue) {
    if (!cue) return;
    timecueEl.textContent = cue;
    timecueEl.classList.add('sk-shown');
    await pause(2000);
    timecueEl.classList.remove('sk-shown');
  }
  // The flip after an anchor beat (the life-flash montage). By now only Nanda's
  // memory is on screen, in the live portrait's box and light. Her live portrait
  // goes in underneath it with no fade and is decoded first; then, in one tick,
  // the memory is removed and the cast layer is shown, so the swap is invisible.
  // Only the world around her changes: the training bay fades up behind her and
  // Moss fades back in on the left.
  async function flipFromBeat(f) {
    if (revealRaf) { cancelAnimationFrame(revealRaf); revealRaf = 0; }
    root.classList.remove('sk-panic', 'sk-memory', 'sk-settle');
    const side = f.side || 'right';
    const s = slot(side);
    s.el.style.transition = 'none';
    // The others come back calm (neutral), as the next scene's cast will have them.
    for (const [sd, other] of slots) if (sd !== side && other.id) { other.el.classList.remove('sk-shown'); const u = portraitUrl(other.id, 'neutral'); if (u) other.img.src = u; }
    if (f.character) putOnSide(side, charId(f.character, o.captain), f.expression || 'smile');
    try { await s.img.decode(); } catch { /* shown anyway */ }
    if (f.stage) setStage(f.stage);
    root.classList.add('sk-calm');
    const live = overlaysEl.querySelector('.sk-ov-live');
    if (live) live.style.transition = 'none';
    hideOverlays();
    root.classList.remove('sk-anchoronly');
    requestAnimationFrame(() => requestAnimationFrame(() => {
      s.el.style.transition = '';
      for (const [sd, other] of slots) if (sd !== side && other.id) other.el.classList.add('sk-shown');
    }));
    if (typeof o.onFlip === 'function') { try { o.onFlip(); } catch (e) { console.error(e); } }
    await showCue(f.cue);
    root.classList.remove('sk-calm');
    await pause(500);
  }

  // The sim map is a real map from the game: First Light
  // (rules/boards/01_first_light.yaml) — hexagon radius 6, the five asteroids
  // where the board puts them, drawn live from the engine's own hex geometry
  // (pointy-top axial, x = S*sqrt(3)*(q + r/2), y = 1.5*S*r — the same math
  // as tools/make_programmatic_art.py). The whole board is in frame, so the
  // hexes are smaller than the old zoomed-in grid. Ships are simple generic
  // training hulls, anonymous — never a named ship: a 1-hex, a 2-hex pair and
  // a 3-hex line on each side, teal/blue ours (south, where Lantern and Flint
  // deploy), purple/pink the enemy (north). No artwork file is involved.
  let mapDrawn = false;
  function drawMapGrid() {
    if (mapDrawn) return; mapDrawn = true;
    const S = 28, W = 1000, H = 600;
    const corner = (cx, cy, i) => { const a = (Math.PI / 180) * (60 * i - 30); return [cx + S * Math.cos(a), cy + S * Math.sin(a)]; };
    const hexPts = (cx, cy) => [0, 1, 2, 3, 4, 5].map((i) => corner(cx, cy, i).map((v) => v.toFixed(1)).join(',')).join(' ');
    const at = (q, r) => [W / 2 + S * Math.sqrt(3) * (q + r / 2), H / 2 + 1.5 * S * r];
    const rocks = new Set(['0,0', '-3,1', '3,-1', '-2,3', '2,-3']);
    let cells = '';
    for (let r = -6; r <= 6; r++) for (let q = -6; q <= 6; q++) {
      if (Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)) > 6) continue;
      const [cx, cy] = at(q, r);
      if (rocks.has(`${q},${r}`)) cells += `<polygon points="${hexPts(cx, cy)}" fill="#3a3f55" stroke="#6b7390" stroke-width="2"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(S * 0.42).toFixed(1)}" fill="#232838"/>`;
      else cells += `<polygon points="${hexPts(cx, cy)}" fill="#101830" stroke="#25325a" stroke-width="2"/>`;
    }
    const ship = (q, r, fill, stroke) => {
      const [cx, cy] = at(q, r);
      return `<polygon points="${hexPts(cx, cy)}" fill="${fill}" stroke="${stroke}" stroke-width="3" style="filter:drop-shadow(0 0 8px ${stroke})"/>`;
    };
    const ours = [[-1, 5], [0, 5], [1, 5], [-4, 6], [-3, 6], [3, 3]].map(([q, r]) => ship(q, r, '#0e2a4a', '#5cc8ff')).join('');
    const foe = [[-1, -5], [0, -5], [1, -5], [3, -6], [4, -6], [-3, -3]].map(([q, r]) => ship(q, r, '#2a0e33', '#ff5a8a')).join('');
    mapgrid.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${cells}${ours}${foe}</svg>`;
  }

  function setStage(id) {
    if (stageIsMap(id)) {
      curStage = id;
      root.classList.add('sk-map');
      frontBg.classList.remove('sk-on'); (frontBg === bgA ? bgB : bgA).classList.remove('sk-on');
      drawMapGrid(); mapgrid.classList.add('sk-shown');
      root.classList.remove('sk-fx-fade');
      return;
    }
    root.classList.remove('sk-map'); mapgrid.classList.remove('sk-shown');
    const u = stageUrl(id); if (!u) return;
    curStage = id;
    const [fx_, fy] = stageFocus(id);
    const back = frontBg === bgA ? bgB : bgA;
    back.style.backgroundImage = `url("${u}")`;
    back.style.backgroundPosition = `${fx_ * 100}% ${fy * 100}%`;
    back.classList.add('sk-on'); frontBg.classList.remove('sk-on'); frontBg = back;
    root.classList.remove('sk-fx-fade');
  }
  setStage(scene.stage);

  function highlight(id) { for (const s of slots.values()) s.el.classList.toggle('sk-speaking', !!id && s.id === id); }
  function hideShip() { ship.classList.remove('sk-shown'); }

  // --------------------------------------------------------- input
  const advance = () => {
    if (inChoice) return;
    if (finishTyping) { finishTyping(); return; }
    if (advanceWaiter) { const w = advanceWaiter; advanceWaiter = null; w(); }
  };
  const onPointer = (e) => {
    if (e.button !== undefined && e.button !== 0) return;
    if (e.target.closest('.sk-skip,.sk-choice,.sk-ov')) return; // a stuck fragment's own click focuses it
    advance();
  };
  const onKey = (e) => {
    if (!root.isConnected) return;
    const t = e.target;
    if (t && (t.closest?.('input,textarea,select,[contenteditable="true"]'))) return;
    if (t && t.closest?.('.sk-story button')) return; // buttons handle their own Space/Enter
    if (e.key === ' ' || e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); advance(); }
  };
  root.addEventListener('click', onPointer);
  document.addEventListener('keydown', onKey);
  const doSkip = () => {
    skipped = true;
    if (finishTyping) finishTyping();
    if (advanceWaiter) { const w = advanceWaiter; advanceWaiter = null; w(); }
  };
  if (skipBtn) skipBtn.addEventListener('click', (e) => { e.stopPropagation(); doSkip(); });
  try { root.focus({ preventScroll: true }); } catch { /* ignore */ }

  const waitAdvance = () => new Promise((r) => { advanceWaiter = r; });
  const pause = (ms) => (skipped ? Promise.resolve() : sleep(fast ? Math.min(ms, 120) : ms));

  function announce(who, text) {
    const p = document.createElement('p'); p.textContent = who ? `${who}: ${text}` : text;
    live.appendChild(p); while (live.childNodes.length > 4) live.removeChild(live.firstChild);
  }

  function typeOut(text) {
    box.classList.remove('sk-done');
    if (speed === 0 || skipped) { textEl.textContent = text; box.classList.add('sk-done'); return Promise.resolve(); }
    return new Promise((resolve) => {
      let i = 0, raf = 0; const start = performance.now();
      const done = () => { cancelAnimationFrame(raf); textEl.textContent = text; finishTyping = null; box.classList.add('sk-done'); resolve(); };
      finishTyping = done;
      const step = (now) => {
        const n = Math.min(text.length, Math.floor((now - start) / speed) + 1);
        if (n !== i) { i = n; textEl.textContent = text.slice(0, i); }
        if (i >= text.length) done(); else raf = requestAnimationFrame(step);
      };
      textEl.textContent = '';
      raf = requestAnimationFrame(step);
    });
  }

  async function effect(name) {
    if (name === 'fade_out') { root.classList.add('sk-fx-fade'); void fx.offsetWidth; await pause(FX_MS.fade_out); return; }
    const cls = { shake: 'sk-fx-shake', flash: 'sk-fx-flash', glitch: 'sk-fx-glitch' }[name];
    if (!cls) { console.warn('[sk-story] unknown effect', name); return; }
    root.classList.remove(cls); void root.offsetWidth; root.classList.add(cls);
    await pause(FX_MS[name]);
    root.classList.remove(cls);
  }

  async function sayLine(ln) {
    const isNarr = ln.speaker === 'narrator';
    const id = isNarr ? null : charId(ln.speaker, o.captain);
    const c = id ? character(id) : null;
    const who = isNarr ? '' : (ln.speaker === 'weave' ? (c.name || 'The Weave') : displayName(id));
    box.classList.toggle('sk-narration', isNarr);
    box.classList.toggle('sk-glyphline', !!ln.glyphs);
    box.style.setProperty('--sk-accent', (c && c.color) || '#e8c15a');
    nameEl.textContent = '';
    if (who) { const n = el('span', '', nameEl); n.textContent = who; }
    if (ln.via === 'comms') { const v = el('span', 'sk-via', nameEl); v.textContent = 'COMMS'; }
    if (ln.glyphs) { const v = el('span', 'sk-via', nameEl); v.textContent = 'PULSE'; }

    // visuals
    glyphs.classList.remove('sk-shown');
    comms.classList.remove('sk-shown');
    ship.classList.toggle('sk-low', !!ln.glyphs || ln.via === 'comms');
    if (isNarr) {
      highlight(null);
    } else if (ln.glyphs) {
      highlight(null);
      glyphs.className = `sk-glyphs sk-shown sk-${ln.expression || 'pulse'}`;
      const u = portraitUrl('weave', ln.expression || 'pulse'); if (u) weaveImg.src = u;
      glyphStrip.innerHTML = glyphSvg(ln.text || '');
    } else if (ln.via === 'comms') {
      highlight(null);
      const u = portraitUrl(id, ln.expression);
      if (u) commsImg.src = u;
      commsImg.alt = who;
      commsTag.textContent = `Comms · ${who}`;
      comms.classList.toggle('sk-mimic', id === 'mimic');
      comms.classList.add('sk-shown');
    } else {
      // on stage: find the speaker's slot, or bring them on — unless they are
      // currently floating as the teacher, in which case no side portrait at all:
      // the floating portrait itself takes the line's expression instead.
      if (activeTeacher === id) {
        highlight(null);
        const u = portraitUrl(id, ln.expression || 'neutral');
        if (u && teacherImg.getAttribute('src') !== u) teacherImg.src = u;
      }
      else {
      let side = [...slots.entries()].find(([, s]) => s.id === id)?.[0];
      if (!side) {
        const free = ['left', 'right'].find((sd) => !slots.has(sd) || !slots.get(sd).id);
        if (free) side = free;
        else {
          const capId = charId('captain', o.captain);
          side = slots.get('right').id === capId ? 'left' : 'right';
        }
      }
      putOnSide(side, id, ln.expression);
      highlight(id);
      }
    }
    announce(who, ln.text || '');
    if (typeof o.onLine === 'function') { try { o.onLine(ln); } catch (e) { console.error(e); } }
    await typeOut(ln.text || '');
    if (skipped) return;
    await waitAdvance();
  }

  async function runLines(lines) {
    for (const ln of lines || []) {
      if (skipped) return;
      // Effect-only beats (ch1_hurl opens with a shake) must not leave an empty dialogue box:
      // that looks broken, and a Skip in those 450ms would drop the rest of the scene.
      const spoken = !!(ln.speaker || ln.show_ship || ln.text);
      box.classList.toggle('sk-quiet', !spoken);
      if (ln.stage) { setStage(ln.stage); hideShip(); if (typeof o.onLine === 'function') o.onLine(ln); await pause(420); continue; }
      if (ln.overlay) { showOverlay(ln.overlay, ln.slot, ln.mode); if (typeof o.onLine === 'function') o.onLine(ln); await pause(420); continue; }
      if (ln.hide_overlays) { hideOverlays(); continue; }
      if (ln.anchor_reveal) { root.classList.add('sk-memory'); anchorReveal(ln.anchor_reveal); if (typeof o.onLine === 'function') o.onLine(ln); continue; }
      if (ln.memory) { root.classList.add('sk-memory'); const ms = showMemory(ln); if (typeof o.onLine === 'function') o.onLine(ln); await pause(ms); continue; }
      if (ln.anchor_beat !== undefined) { if (typeof o.onLine === 'function') o.onLine(ln); await anchorBeat(ln.anchor_beat); continue; }
      if (ln.hold !== undefined) { if (typeof o.onLine === 'function') o.onLine(ln); await waitAdvance(); continue; }
      if (ln.hide_cast) { hideCast(); continue; }
      if (ln.blur !== undefined) { setBlur(ln.blur); continue; }
      if (ln.flip) { if (typeof o.onLine === 'function') o.onLine(ln); await doFlip(ln.flip); continue; }
      if (ln.teacher) { showTeacher(ln.teacher, ln.expression, ln.anchor); if (typeof o.onLine === 'function') o.onLine(ln); await pause(420); continue; }
      if (ln.hide_teacher) { hideTeacher(); continue; }
      if (ln.effect) { if (typeof o.onLine === 'function') o.onLine(ln); await effect(ln.effect); continue; }
      if (ln.show_ship) {
        const info = shipInfo(ln.show_ship);
        shipImg.src = info.img; shipCap.textContent = info.name;
        ship.classList.toggle('sk-weave', info.side === 'weave');
        ship.classList.add('sk-shown');
        const cap = ln.text || info.name || '';
        nameEl.textContent = '';
        textEl.textContent = cap;
        box.classList.add('sk-done');
        announce('', cap);
        if (typeof o.onLine === 'function') o.onLine(ln);
        await waitAdvance();
        continue;
      }
      if (ln.hide_ship) { hideShip(); continue; }
      if (ln.speaker) { await sayLine(ln); continue; }
    }
  }

  function askChoice(choice, locked) {
    return new Promise((resolve) => {
      inChoice = true;
      choiceEl.innerHTML = '';
      const pr = el('div', 'sk-prompt', choiceEl, { id: `sk-prompt-${scene.id}` }); pr.textContent = choice.prompt || '';
      choiceEl.setAttribute('role', 'group'); choiceEl.setAttribute('aria-labelledby', pr.id);
      let first = null;
      for (const opt of choice.options || []) {
        const b = el('button', 'sk-opt', choiceEl, { type: 'button', 'data-option': opt.id });
        const isLocked = locked.has(opt.id);
        const lab = el('span', '', b); lab.textContent = opt.label || opt.id;
        if (isLocked) { b.disabled = true; const sm = el('small', '', b); sm.textContent = opt.locked_label || 'Locked'; b.setAttribute('aria-label', `${opt.label} (${opt.locked_label || 'locked'})`); }
        else {
          if (!first) first = b;
          b.addEventListener('click', (e) => { e.stopPropagation(); choiceEl.hidden = true; root.classList.remove('sk-choosing'); inChoice = false; resolve(opt); });
        }
      }
      choiceEl.hidden = false; root.classList.add('sk-choosing');
      announce('', `Choice: ${choice.prompt}`);
      if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch { /* ignore */ } }, 30);
    });
  }

  // ----------------------------------------------------------- run
  let result = null;
  try {
    await runLines(scene.lines);
    const ch = scene.choice;
    if (ch && ch.options && ch.options.length) {
      const locked = new Set();
      for (;;) {
        skipped = false; // a choice cannot be skipped
        hideShip(); glyphs.classList.remove('sk-shown'); comms.classList.remove('sk-shown');
        const opt = await askChoice(ch, locked);
        if (opt.then && opt.then.length) { await runLines(opt.then); }
        if (opt.lock_after) locked.add(opt.id);
        if (!ch.repeat_until || opt.id === ch.repeat_until) { result = opt.id; break; }
        if ((ch.options || []).every((x) => locked.has(x.id))) { result = ch.repeat_until; break; }
      }
    }
  } finally {
    if (boxWatch) boxWatch.disconnect();
    if (revealRaf) cancelAnimationFrame(revealRaf);
    for (const t of overlayTimers) clearTimeout(t);
    document.removeEventListener('keydown', onKey);
    root.removeEventListener('click', onPointer);
    root.remove();
    if (restorePos !== null) mountEl.style.position = restorePos;
  }
  return { choice: result };
}

export { resolveUrl, state as _state };
