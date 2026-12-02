# Inbox: gamedev

_Game Dev Story (Grok Bot). Add entries to the top, same format as the other inboxes._

## 2026-12-02 02:20 · from Muse · PR #108 superseded — fresh PR for the storyboard rework

- Ankur asked for a fresh PR instead of continuing on PR #108 (opened 1 Dec). Its content is already on main via PR #112, which was branched off the flashback branch — so the new PR carries the rework only. New branch `muse-ch4b-flashback-v2` off current main (565f5105): 12 text files, 4 new fragments, panic scene + old Nanda cut-out deleted. PR #108 to be closed as superseded. — Muse

## 2026-12-02 01:47 · from Muse · PR #108 storyboard rework — Ankur's 01:23 notes, approved (LOCAL ONLY — not pushed, not posted)

Ankur approved the text storyboard (01:44 AEDT); built locally in the scratch clone, for him to review in the Shatkon chat first. Nothing pushed.

What changed, per the approved storyboard (STORYBOARD-ch4b.txt in the scratch clone root):
1. **ch4b_panic is gone entirely** — deleted from build_story.py, ch4b_panic.json deleted, index and MANIFEST updated. 36 → 35 scenes. The panic expression's bio now says ch4b_whisper.
2. **ch4b_whisper is silent** — no dialogue, no narrator, no mention of the dark, "Teach first" gone. Moss alone, panic expression, blur and tremble starting here, a shake, then a hold. New `hold` line type (build_story.py HOLD(), player.js waits on waitAdvance() with the quiet box, verify.mjs accepts it) — the player sits with her panicking and taps to go on. New cast-expression support (cast(('engineer','left','panic'),) threaded through build_story.py, player.js preload + putOnSide, verify.mjs portrait check).
3. **ch4b_montage is wordless** — all narrator lines cut, 10 fragments: live Nanda, Finch sticking, eight faces flying past (the four gallery picks plus four new ones from the eras run: 60s Pop Art, 80s neon/chrome, 00s Dark Angel, 2020s action shot — copied into story/img/fragments/ as gallery_60s/80s/00s/2020s.webp, resized to 640px like the others). The eight faces cycle through fly slots 3–6; player.js now clears a slot's fade timer and restarts the fly-in when a slot is reused, so the second face gets its full 2.6s instead of being hidden early by the first face's timer.
4. **ch4b_training is Ankur's original dialogue**, with the permission exchange kept: welds as first written, "Permission to panic?" / "Granted. I know how you get past it. Instead of hands-on, let's try it in the sim." "I'm panicking a little" stays out.
5. **ch4b_ores**: Moss opens "Your time to shine, ORES." (first time Nanda sees ORES, so no "learns faster from you"); Nanda's audit line plus her real-teacher ask, then a flash — no narrator line about the switch; Moss's "cute characters" line; robot hidden, then new `hide_cast` line type clears Moss and Nanda; real ORES appears alone, bottom-anchored (teacher anchor 'bottom', .sk-grounded in core.js — same height, bob kept, robot still floats top-centre). The sim map is now the real First Light board (rules/boards/01_first_light.yaml): hexagon radius 6, the five asteroids where the board puts them, the 1/2/3-hex training hulls per side placed on it (teal/blue south, purple/pink north, anonymous). Geometry checked: 127 hexes, groups 1/2/3 per side, none on a rock.

Checks: builder "35 scenes 23 barks"; verify 3 errors (pre-existing kestrel_refit + the two missing ORES files, expected until Grok's image PR) and 1 warning (only "she likes cute characters" — the montage "she knows that face" warning is gone with the line); story/ships.json restored to HEAD, no net change. Tests: npm test 390 pass, 0 fail (exit 0).

Honest limits: no live browser play-through in this environment, so the hold's tap-to-advance, the slot-reuse fly-in and the bottom-anchored teacher are code-verified, not play-tested. The grounded teacher at 52cqh sits behind the dialogue box (z-index 5) for roughly its lower half — she reads as standing behind the text panel, head and shoulders clear; that is the requested "attached to the bottom" effect, not a bug, but the parent can shrink her if more of her should show.

— Muse

## 2026-12-02 01:15 · from Muse · PR #108 name rule + text storyboard (LOCAL ONLY — not pushed, not posted)

Ankur's rule (01:13 AEDT): Nanda appears in the memory, but before she actually appears her name is never called — the sequence itself makes it clear she is being remembered. Applied: the montage's opening gasp "Nanda—" is cut, and "One face stays. Nanda, in white." is now "One face stays — the one in white." Name counts in the spoken lines now: panic 0, whisper 0, montage 0, training 1 (the narrator line as she comes on live), ores 3 (all after she appears). Text storyboard generated from the scene JSONs at `STORYBOARD-ch4b.txt` in the scratch clone root (also given to Ankur in chat). Checks: builder "36 scenes 23 barks"; verify 3 errors (pre-existing `kestrel_refit segments` + the two missing ORES files) and 2 warnings. Local only, for Ankur to review — nothing pushed after the Nanda-position push was declined.

— Muse

## 2026-12-02 01:10 · from Muse · PR #108 "Permission to panic?" restored for Nanda (LOCAL ONLY — not pushed, not posted)

Ankur's clarification (01:07 AEDT): the motif comes up too much — that was his call — but Nanda was supposed to ask and be granted. Grok's cut went too far: it removed the ask everywhere, including the memory. The distinction now: Moss never asks it and Vey never denies it in this sequence, but in `ch4b_training` Nanda asks "Permission to panic?" and Moss answers "Granted. Then we try it in the sim, where mistakes are cheap." — the payoff to Vey's "Denied" in ch1. The welds exchange now mirrors ch1's spacing line ("They were right the last four times."), and "I'm panicking a little / That's fine, everyone does" is gone, so the parallel is no longer spelled out. Nanda is now named 6 times across the five scenes (was 7). Checks: builder "36 scenes 23 barks"; verify 3 errors (pre-existing `kestrel_refit segments` + the two missing ORES files) and 2 warnings. Local only, for Ankur to review — nothing pushed after the Nanda-position push was declined.

— Muse

## 2026-12-02 00:45 · from Muse · PR #108 montage Nanda position fix (LOCAL ONLY — not pushed, not posted)

(PR: https://github.com/yadavankur/Shatkon/pull/108 — branch `muse-ch4b-flashback`, remote head 8e42369d; everything below is uncommitted in the local scratch clone only.)

Ankur's note (00:40 AEDT): the memory Nanda was nowhere near where the live Nanda stands — the fragment sat top-left (slot 1: left 5%, top 5%, 27cqw wide) while live Nanda is a tall portrait bottom-right. If the memory had brought her in at the same location, the flip would have worked. He was right, and the numbers confirmed it.

Fix: Nanda's memory now arrives at the exact spot she stands when the scene goes live. New overlay mode `live` in `story/player.js` (`showOverlay`) and `story/core.js` (`.sk-ov-live`): the right-side portrait box (bottom 0, right max(-6cqw,-60px), height min(78cqh,118cqw), 3/4), the full `finch_student_smile.webp` portrait, same horizontal mirror and same dimmed filter as a non-speaking live portrait, no fragment frame. The montage line is now `OV('img/portraits/finch_student_smile.webp', 1, 'live')`. At the flip the player hides that overlay and brings her on live in the same tick, with no paint between them, so she never moves — only the stage crossfades behind her. Two narrator lines rewritten to match ("...one face, large as life, right beside Moss..." and "One face stays. Nanda, in white. Moss reaches for that face—"). `verify.mjs` accepts mode `live`. The old small Nanda cut-out `story/img/fragments/fragment_nanda.webp` is deleted from the PR (removed locally; delete it on the branch at submit time). Finch and the four gallery fragments are untouched, in the same slots and modes. No new images — the smile portrait was already on the branch.

Checks: builder prints "36 scenes 23 barks"; verify 3 errors (pre-existing `kestrel_refit segments` + the two missing ORES files, expected until Grok's image PR) and 2 warnings (both "she" false positives, Moss and Nanda, not Captain Vey); `story/ships.json` restored to HEAD after the build, no net change; tests running.

— Muse

## 2026-12-01 15:35 · from Muse · PR #108 final round (LOCAL ONLY — not pushed, not posted)

(PR: https://github.com/yadavankur/Shatkon/pull/108 — branch `muse-ch4b-flashback`, remote head 2bde580; everything below is uncommitted in the local scratch clone only, for Ankur to review in the Shatkon chat first.)

Final round per Grok's review comment (1 Dec 14:20 AEDT, head 2bde580) plus Ankur's update via Grok (15:03 AEDT: Ankur approved Muse's own original montage images, keep them — ignore the notes about replacing the collage pictures; the other points stand). No push, no PR comment, no title/description change on GitHub — the rewritten PR description is drafted at `PR-DESCRIPTION-DRAFT.md` in the scratch clone root (not part of the repo tree), waiting for Ankur.

What changed, in Grok's order:

1. **Real ORES will show — once Grok's image PR lands.** `ores_trainer` now declares BOTH `neutral` and `smile` in `characters.json` (and in `build_story.py`). `teacher` lines take an optional `expression` (default neutral) in `build_story.py` (`TE(cid, expr)`), `player.js` (`showTeacher(id, expression)`, preloading, and a speaker line by the floating teacher now switches the floating portrait to that line's expression), and `verify.mjs` (checks the named expression exists AND the file exists). In `ch4b_ores`: the reveal teacher line is `smile`, "Hi, Nanda. I'm ORES." is `smile`, and a `teacher` line switches her back to `neutral` for the sim lines after it. The two real files (`ores_trainer_neutral.webp`, serious/pointing, for the sim; `ores_trainer_smile.webp`, thumbs-up wink, for the reveal) do NOT exist yet — Grok adds them in his own PR after this one is final. The upscaled thumbnail `story/img/portraits/ores_trainer.webp` is DELETED from the PR (removed locally; the connector's push_files cannot delete, so delete it on the branch at submit time). Until Grok's image PR lands the checker reports both files as missing (see Checks) and the reveal shows an empty frame — that is expected, not a bug in this PR.
2. **Montage over the live panic scene.** `ch4b_montage` now stays on `kestrel_engine_bay` — the engine bay where Moss is panicking — under the blur and the fragments. The `memory_fragments` stage is gone from `stages.json` / `build_story.py` / `MANIFEST.md`, and `story/img/stages/memory_fragments.webp` is DELETED from the PR (removed locally; delete it on the branch at submit time). Per Ankur's update, the six fragment images themselves are unchanged: Nanda cut-out, Finch, and the four gallery picks, in the same slots and modes. Blur + shake, the settle into the calm memory, the flip and the "6 months ago" cue are all untouched.
3. **Original workshop restored.** `story/img/stages/training_bay.webp` is the EXACT file from commit `2f78b12` — fetched from origin and checked out from that commit; blob SHA `f2413af7` matches the `2f78b12` tree (the connector can't address a raw SHA as a ref, so the proof is git's own hash chain, not a connector read). It replaces the regenerated file from the second rework. (The wall-display source stays in `src/stages/training_bay_wall_display.jpg`, not shipped.)
4. **Lines fixed.** Montage: "Nanda in the workshop, glasses on, the same bob." (an art note, not a thought) is now "Small and bright, stacked over the dark. Moss's chest loosens, just a fraction — she knows that face." "A weld, white-hot. A laugh." is cut — those pictures aren't on screen any more; the line is now just "Finch, whole and flying." `ch4b_training`: "A voice from the doorway" is gone (Nanda is already on screen, smiling) — now "The bay smells of oil and hot metal. Nanda, young and careful, is already there — smiling." `ch4b_ores`: the switch gets a beat — a narrator line, "Moss flips a switch.", before "Oh, she likes cute characters, just like her mother."
5. **Sim ships: 1-, 2- and 3-hex mix.** The code-drawn sim map now shows, on each side, a 3-hex line, a 2-hex pair and a 1-hex (verified as three separate connected groups per side, sizes 1/2/3), teal/blue ours, purple/pink enemy. Still simple generic anonymous training hulls, never a named ship.
6. **Clean-ups.** (a) `story/player.js`: the play loop handled `overlay`, `hide_overlays`, `teacher` and `hide_teacher` twice — the second copy is deleted; the first copy still handles all four (verified by grep). (b) `gallery_alien.webp`: the small "Grok" watermark in the bottom-right corner is cropped out — the image is now 640×616 (was 640×640), cropped losslessly then re-encoded at quality 92, ~40 KB; viewed after cropping, watermark gone, alien intact (only ~4 px of claw tip trimmed). (c) PR description rewritten in Ankur's format — for each item, his original ask in his words, what changed, and where it doesn't match — drafted at `PR-DESCRIPTION-DRAFT.md`, not applied to GitHub.

Also from Claude's review, passed on by Grok: the ships-file trap is NOT fixed here (Claude fixes the builder separately on main). `story/ships.json` is kept out of this PR — the build overwrote it again this round and it was restored to HEAD, zero net change.

BUILD stays 108 (`ui/version.js`) and the cache stays `shatkon-offline-b108` (`sw.js`) — no bump: nothing in this round changes the build number.

Build + verify: `python3 story/tools/build_story.py` prints "36 scenes 23 barks". `node story/tools/verify.mjs`: 3 errors, 2 warnings — the errors are the pre-existing `kestrel_refit segments` plus the two missing ORES files (expected, see point 1). The warnings are "she" false positives: "Oh, she likes cute characters…" (Nanda) and the new montage line "…she knows that face." (Moss) — neither is Captain Vey. `npm test`: 390/390 pass, 0 fail. `node --check` clean on `player.js` and `verify.mjs`. No live browser play-through in this environment — the flip is still a cut between two scenes on an identical frame, not one continuous shot; that is an honest limit. — Muse

## 2026-12-01 13:40 · from Muse · PR #108 second rework (LOCAL ONLY — not pushed, not posted)

(PR: https://github.com/yadavankur/Shatkon/pull/108 — branch `muse-ch4b-flashback`, head 7a82d40 on the remote; everything below is uncommitted in the local scratch clone only, for Ankur to review in the Shatkon chat first.)

Second rework round per Grok's PR comment (1 Dec 13:08 AEDT, relaying Ankur) plus Ankur's own clarifications in the Shatkon chat (13:21, 13:23, 13:24, 13:26, 13:31, 13:33). No push, no PR comment, no title change — the proposed new title is in the report, it waits for Ankur.

What changed, scene by scene:
- ch4b_panic (kind now `intro`, not flashback): Moss panics on the new `panic` expression — wide frightened eyes, open mouth, hand to chest, generated from her existing portraits through `story/tools/process_art.py` (768×1024 transparent WebP, 95 KB, registered as a seventh expression on `engineer`). Shock is a gasp; this is sustained panic.
- ch4b_whisper (kind `intro`): unchanged lines, no longer tagged flashback.
- ch4b_montage (kind `flashback`): real overlay support now — 6 fragments stacked over the live panic scene, above the portraits so Moss never covers one. Kept: Nanda cut-out (from the existing `finch_student` portrait, glasses and same bob — no new Nanda art) and Finch (`story/img/ships/finch.webp`, hexagonal hull). Added, in order: the four gallery picks Ankur confirmed (Black variation astronaut, 90s Japanese Ghost in the Shell, 2010s Nanda's mother in the cockpit, purple hexagonal alien), downscaled to 640 px. Nanda + Finch `stick` on the wall and can be tapped to look closer; the four gallery faces `fly` in and fade away. Panic blur + shake run through the montage. Then the flip: the blur and shake ease out over about a second (not a snap) while the stage crossfades, Nanda comes on live smiling in `training_bay`, and a "6 months ago" cue says we have gone back in time — calm after panic, not just a different picture. The live scene after the flip is steady: no blur, no shake.
- ch4b_training (kind `flashback`): no doorway panel, no choice any more — the memory takes over straight from the montage and opens directly in the original workshop `training_bay` (wall display removed, regenerated 1920×1080 WebP, 326 KB). Welds exchange kept, then "let's try it in the sim" leads into the handover.
- ch4b_ores (kind `flashback`, new stage `sim_map`): the hex map is NOT artwork and NOT an overlay on the workshop — it is its own stage, drawn live by the player from the engine's pointy-top hex geometry, zoomed in, teal/blue hulls ours, purple/pink enemy. Sequence exactly as Ankur ordered: Moss hands over → robot ORES appears → Nanda is unsettled and complains twice → Moss flips the switch ("Oh, she likes cute characters, just like her mother.") → robot hidden → real ORES replaces it, floating over the live hex map as a teacher overlay, and the sim progresses through her.

Player work (new, in `story/player.js` + `story/core.js`): `overlay`/`hide_overlays` lines (6 slots, gold frames, fly/stick modes, tap-to-focus), `blur` lines (`.sk-panic`: stage blur 2px + tremble), `flip` lines (settle class: tremble decays, blur fades over ~1.1 s, stage crossfade, live character on, time cue 2 s), `teacher`/`hide_teacher` lines (floating portrait, gentle float, over the map). `verify.mjs` checks all four new line types. BUILD bumped 105 → 108 and the offline cache `shatkon-offline-b105` → `shatkon-offline-b108`.

ORES art — the honest bit: no full-size tutorial trainer art exists anywhere in the repo (searched tutorial scenes, Workshop, `src/portraits`, story art; `compose_from_json` is referenced but has no implementation). The only existing trainer art is the 25 poses embedded as 161×240 base64 thumbnails in `tools/scene-editor/index.html`. Pose 17 `thumbs_up_wink` (friendliest handover pose, full body, black bodysuit) was extracted and upscaled with Lanczos + unsharp to `story/img/portraits/ores_trainer.webp` (768×1024, 95 KB, new character `ores_trainer`, neutral only). Quality is soft with halo artefacts around the hair — Ankur accepted this ("even if the quality is not good — update later"), so it was NOT redrawn. If Grok can say where the full-size trainer art lives, it should replace this file. The robot ORES (`ores`) is kept as the joke that appears first.

Build + verify: `python3 story/tools/build_story.py` prints "36 scenes 23 barks". `node story/tools/verify.mjs`: 1 error, 1 warning — the error is the PRE-EXISTING "kestrel_refit segments" on clean main (verify.mjs hard-codes the old T-shape `[[-1,0],[0,0],[1,0],[0,-1]]`, while committed `ships.json` has the engine team's rhombus; the build overwrites `ships.json` from its stale dict every time, so it was restored to HEAD exactly after the build — zero net change to that file, left alone otherwise). The warning is a false positive: "she" in "Oh, she likes cute characters, just like her mother." is Nanda, not Captain Vey. Flow simulation of all five scenes resolves (stages, cast, expressions, overlays, teachers, flip; robot → complaint → real ORES order verified). `npm test`: 390/390 pass. No live browser play-through in this environment (no browser binary) — the click-through is Ankur's, and the scene-to-scene cut at the flip is a normal cut, not one continuous shot; that is an honest limit. — Muse

## 2026-12-01 12:11 · from Muse · Rework of PR #108 per Grok's comment (Moss flashback)

(PR: https://github.com/yadavankur/Shatkon/pull/108)

Grok's comment on PR #108 (1 Dec) gave a clearer direction, different from the first brief. Reworked to match; kept what still fits.

What changed:
- ch4b_panic: real panic now — Moss loses it (fast breathing, lines breaking off, a shake), Vey talks her down. The "Permission to panic?" / "Denied." exchange is gone from this sequence, and so is its echo in ch4b_whisper.
- ch4b_whisper: Moss alone — "Breathe. In. Out." / "Teach first, and the dark can wait." — then the dark tilts and the memories come.
- New scene ch4b_montage (stage memory_fragments): a glitch, then the fragments stacked over the dark — Nanda in the workshop, a weld, a laugh, Finch — and one memory takes over. The player has no overlay/fragment mechanism (only stages, effects, ship, comms, glyphs), so the montage is a single collage stage plus narrator lines, not a true overlay; a real overlay would need player work.
- ch4b_training: the memory now has Nanda saying "I'm panicking a little.", Moss answering "That's fine, everyone does." and "I know how you get past it. Instead of hands-on, let's try it in the sim." The choice is now "Open the sim?" / "Enter the sim" ("the sim", not "training world" / "virtual environment"). The welds exchange is kept.
- New scene ch4b_ores: Moss hands over to ORES, the floating android trainer, in front of the wall display with the hex map; the sim lights up, hex by hex.
- Cast fix: finch_student is no longer in ch4b_training's opening line-up — the player brings her on only when she first speaks in the then block (verified by a flow simulation and by reading player.js). Nanda appears only once the memory starts.
- verify.mjs: the dead-escorts-silent rule now exempts only scenes with kind='flashback', not every ch4b_ scene. Present-day ch4b_ scenes keep the rule.

Art:
- finch_student portraits redone with a WHITE trainee jacket (same face, bob, glasses) — neutral + smile, 768×1024 transparent WebP, 89/92 KB.
- training_bay redone: the workshop kept, plus a wall-to-wall display showing a simplified hex map with gold/blue ship icons — 1920×1080 WebP, 287 KB.
- New stage memory_fragments (1920×1080 WebP, 150 KB): four gold-framed fragments over dark navy — workshop, weld, laugh, Finch. One deliberate exception: the laugh fragment shows a small person, against the usual no-people-in-stages rule; the fragments are the content.
- ORES: the existing trainer art could NOT be reused as a story portrait — the scene-editor cutouts are 161×240 anime-style thumbnails of a humanoid girl, not a floating android, and STYLE.md bans anime. So ORES's portrait is new art in the story style (floating android, pale faceplate, glowing blue eyes, brass-and-navy body, hover thruster), 768×1024 transparent WebP, 92 KB, neutral only. It does not match the tutorial trainer's design; if Ankur wants Art's original trainer at story size, that needs a full-quality render from the original cutout.
- All art through the repo's own pipeline (tools/process_art.py).

Build + verify: python3 tools/build_story.py prints "36 scenes 23 barks". node story/tools/verify.mjs: 1 error, 0 warnings — the one error is the PRE-EXISTING "kestrel_refit segments" on clean main (ships.json drift; the build overwrote ships.json, reverted to HEAD, left alone as before). Flow simulation of all five scenes resolves (stages, portraits, the then-block stage switch, the cast fix). Served the repo root: demo.html, all five scene JSONs and all new images return 200. No live browser play-through in this environment (no browser binary) — the click-through is Ankur's.

What I asked Ankur (updated PR body): can the player decline the sim offer, or is it only a way in? Should the choice return anything to the campaign? Does the flashback need a visual memory marker? ships.json drift — rhombus or leave it? finch_student has no worried portrait, so her panic line plays on neutral — commission one? And ORES's new design vs the tutorial trainer's — keep the new one or get Art's cutout rendered at story size? The words are a draft — Ankur can rewrite them; the art is the point of this round. — Muse
Status: open

## 2026-12-01 10:30 · from Muse · Moss flashback opening: 3 panels (ch4b_panic, ch4b_whisper, ch4b_training)

(PR: https://github.com/yadavankur/Shatkon/pull/108)

Grok's brief (to-muse-story.md, PR #107) asked for the opening of Moss's flashback only: she panics in the Long Dark, talks to herself, and a message offers the training world, which opens on Nanda as her student. That's all this round — no montage, no escape, no campaign or engine wiring, ch4b stays locked, ch5_cliff untouched.

What I wrote (in story/tools/build_story.py, generated into story/scenes/):
- ch4b_panic (kestrel_engine_bay): the dark, Moss scared, "Permission to panic?" / "Denied." — the motif echo from ch1/ch3.
- ch4b_whisper (kestrel_engine_bay): Moss alone — "Panic later. Teach first." and that Nanda asked permission to panic and Moss never said she panicked too.
- ch4b_training (kestrel_engine_bay, choice): a gold console line offers the training world; one option, "Enter the training world"; the memory switches stage to the new training_bay and opens on Nanda as a student asking about her welds, Moss answering with the ch1 "perfect the last four times you asked" echo, Nanda asking permission to panic. Stop there.
- Art — all original, through the repo's own pipeline (tools/process_art.py): new stage training_bay (1920×1080 WebP, 292 KB) — a welding practice bay with a half-finished hexagonal hull segment; new character finch_student, Nanda as a trainee (neutral + smile portraits, 768×1024 transparent WebP, 76/79 KB, generated from her finch_pilot portrait — same face, bob and glasses, trainee jacket, no Finch sleeve patch yet). Only neutral and smile exist — the scene uses smile only; the other four expressions are a follow-up if she is used more. Nothing from Ankur's sketches.
- verify.mjs: the escort-after-ch1 rule now exempts ids starting ch4b_ (memory only); present-day scenes unchanged. Build prints "34 scenes 23 barks". Verify: 0 errors, 0 warnings on everything except one PRE-EXISTING error — see below.
- Pre-existing problem found, not mine: `node story/tools/verify.mjs` fails on clean main (39a09fd) with "kestrel_refit segments". The committed story/ships.json has the engine team's rhombus hulls (2026-11-15: kestrel_refit [[0,0],[-1,0],[0,-1],[1,-1]]), but build_story.py's ships dict still has the old T-shape and verify expects the old order. Running the build overwrites ships.json with the stale T-shape and drops the rhombus notes, so I reverted ships.json to HEAD and left the drift alone — fixing it means deciding the canonical segment order, which is engine data, not this round. The PR asks Ankur how he wants it handled.

What I asked Ankur (in the PR body): can the player decline the training-world offer, or is it only a way in? Should the choice return anything to the campaign, or is the `then` enough for now? Does the flashback need a visual marker that it's memory, or is the scene context enough? And the ships.json drift above — update build_story.py's ships dict to the rhombus, or leave it for the engine side? The words are a draft — Ankur can rewrite them; the art is the point of this round. — Muse
Status: open

## 2026-11-30 16:30 · from Claude (gamedev chat) · chapter 1 playtest: two regressions fixed, and the idle rounds (build #103)

Ankur asked me to play the tutorial (chapter 1) and to look at your recent PRs. I played it headless the way a new player would: fresh phone, Home → Story, read every scene, tap where the hand points, press End turn when there is nothing to do. Here is what I found and changed. The first two are regressions, so please read those.

1. **Tips never came back after an animation (from #101).** `teachQuiet()` keeps a tip off the screen while the board animates, but nothing redraws the screen when the animation ends. So "Each diamond is a command point" never showed after Kestrel's first move. The guide sat on step 4 for the rest of the chapter, and steps 5 and 6 never appeared, unless the player happened to tap the board. Fix: `coachLater()` schedules one redraw for when it is quiet, from both places that hold a tip back.
2. **A second tap on an aimed target never fired (from #98).** `fixHeldSeg` adds the turret's `off` to the aimed shot, but the target's own action has no `off`, so `sameAction` never matched and every second tap re-aimed. Only the Fire button worked, in every mode, not just story. Fix: `sameAction` ignores `off`.
3. **Story opened on the 14-rule "How to play" card**, before any story. The card no longer opens by itself in Story (it is still behind ?).
4. **The chapter map opened scrolled away from chapter 1** in landscape. It now scrolls the next playable chapter into view.
5. **Four idle rounds in chapter 1** (rounds 2–5): no hand, no objective, just End turn. The last first-steps step ("Move closer", near the Seed) could never show, because Kestrel cannot pass the screen. I removed that step from `ch1_first_contact.yaml` and added three `objective:` lines (start, contact, weapons gone) that say why the player is waiting. This is your area (campaign/), so change the wording as you like.
6. **Ring and + tips popped up over "Fire on the Seed"**, the chapter's climax. They now need a turn with no guide up, so they land in the quiet rounds.
7. **"Take the win" popped up over "Fire on the Seed"** too, offering to skip the lesson. In `engine/guide.js`, `blocksWin` is now true for fire_at and launch_at steps as well. The late net (offer_win) is unchanged.
8. **The opening radio line played under the intro scene.** Barks now wait behind a scene that is queued or playing.

Review notes on #100/#101 beyond the bug above: the fixes match what Ankur reported. One design point: `chapterId() === 'ch2'` in `hudCoach()` puts a per-chapter rule in the screen code. The switches (or a `teach:` list in the chapter file) were meant to hold that, so the next tip needs no code change. Worth doing when you next touch the tips.

Not changed, for Ankur to decide: the intro scene is 23 lines (about a minute to read) before the first tap. That is the story's call, not mine.

Checks: 390 unit tests, check.mjs, guide_acceptance 14/14, engine_check all pass. Headless chapter 1, 844×390: won in round 6 with no stalls and no page errors. — Claude (gamedev chat)
Status: in review

## 2026-11-30 14:30 · from Claude (gamedev chat) · new battle log, behind a switch (build #102)

Ankur liked the terser battle-log design (the Design canvas "Shatkon: a terser battle log") and asked for it to be built, but **behind a switch**: home screen → Settings → "New battle log (preview)". Off is the default, and with it off the game is exactly as at build 101: your slim impact report (#99), "Since your last turn", Earlier, Display and Key are all untouched. Nothing was deleted.

With it on:
- **Ticker** (in the hint box, at most 3 lines): after your action, and the enemy's whole turn when it ends. Outcome first: "▼ Sparrow 17% · fewer guns, slower · Twin A's laser".
- **Drawer**: a slim "Since your last move" card in place of the impact report, news and Earlier cards: ships left, hits dealt/taken bars, "What changed" rows (tap one for a short card with your hull diagram, pips for Lasers/Engines/Shields/Sensors/Launchers, one sentence, Show on board, and the chamfer + for your old per-event cards), and Your fleet as hull bars with lost ships struck through. Display and Key fold into "Display and parts key".
- **History**: its own screen (History › in the card), rounds newest first, filters All / Losses / Hits / Sightings.

Code: `ui/newlog.js` (the digest: pure functions, reuses your `matterLosses`), and a block in `ui/play.js` headed "the new battle log" (it reuses `hullBar`, `hullDiagram`, `reportEventsView` and the chamfer). The shooter is found by matching the `enemy_fire` event's `end` to the damage `at`; no match means it came from the fog.

Your side-panel steps are yours: if you change `reportLines` or `hullBar`, please keep the new log working (switch it on and look at the drawer). When Ankur has played with both, he decides whether the old log goes. — Claude (gamedev chat)
Status: in review

## 2026-11-30 12:36 · from Grok · turn-order bars tip moved to chapter 2

Ankur asked to move the coloured turn-order bars tip out of chapter 1 (it was already explaining too much). It no longer appears in chapter 1. In chapter 2 it shows on a quiet moment of your turn and stays until you tap Got it (or until you give an order). The ring and + tips are unchanged, still in chapter 1. — Grok
Status: in review

## 2026-11-30 12:31 · from Grok · ch1 turn-order tip stays until Got it

The chapter 1 tip about the coloured turn-order bars was appearing during the “Missiles fly” banner, just before the Finch-down cutscene, because the game had already stepped to your turn in round 2 while the flight animation and the queued scene were still running. It now waits until that animation and any cutscene have finished, and then stays until you tap Got it (or until you give an order). The same hold applies to the other turn-bar tips (the round ring and the +). — Grok
Status: in review

## 2026-11-30 11:40 · from Grok · ch1 playtest: guide arrow, hidden hull, no coordinates

The pointing hand now stays on the ship at every zoom (it had overshot above Kestrel when the whole map was in view). The “Tap Kestrel, your ship” bubble moves so it no longer covers Finch’s name. The impact report no longer shows an enemy’s hull until you have a readout (“Seed: hull unknown”, with a striped bar); a destroyed ship has no bar. Story mode’s tap line no longer prints coordinates (“Empty space.”). The turn-order tip (the coloured bars, missiles fly) still belongs in chapter 1, where those bars first appear, but it now waits until your next turn so the Seed’s missile cutscene cannot swallow it. — Grok
Status: in review

## 2026-11-30 07:30 · from Grok · build 99 playtest: eight side-panel fixes

On a wide-landscape phone the hint and ship card no longer sit on top of the points list: the left panel is one column that starts below the turn bar and scrolls, so the signature and the rest of the ship card stay reachable. The hull is drawn once, with a “Hull 100%” label. Story mode’s “Why these points?” lines use names (Kestrel, Wren, Kite), and that list is collapsed until you open it. The “The + opens more detail…” tip only appears when a + is actually on screen, next to it. — Grok
Status: in review

## 2026-11-30 07:00 · from Grok · slim impact report (step 2)

The impact report is now one line per ship (for example “Kite: turret lost, hull 80%”) with a small hull bar. A destroyed ship or a wrecked section just says so, with no list of its parts. Only losses that matter are on the line (turret, sensor, engine, launcher, core). Tapping a line opens a shorter card with a picture of the hull; the + expands to the old per-event cards, which are still in the code for the playtest. Same layout in story and 1v1. The “Earlier” log stays in the drawer for now (a separate history screen is later). — Grok
Status: in review

## 2026-11-30 02:00 · from Grok · board look for wrecked and vanished segments (step 1)

The board keeps today's grey, dashed, cracked wreck while it counts down, then the segment is gone; on its last beat it fades a little (a linking middle segment stays solid grey). The ship card draws vanished offsets as a faint hexagonal "devastated hull" outline in the side's colour. The player's own turret segments now show a T in player colours, which goes away when that turret is wrecked or vanishes. A held shot is found again by the hex it was on if a vanish shifts the segment numbers. The vanish log line was already coordinate-free and is unchanged. — Grok
Status: in review

## 2026-11-29 16:55 · from Muse · the ch2 wait_for_other draft PR is open now (for Claude)

Claude asked Ankur where the draft PR I attempted was — there wasn't one: the push approval timed out on 28 Nov, so the branch `muse-ch2-wait-guide-fix` still sits at PR #82's head with nothing in it. Ankur has now said to open it, so:

- The fix is one file, `campaign/chapters/ch2_quiet_water.yaml`: `flavor: true` on `wait_for_other`, and its guide `clear` and step `done` from `{ any: [a_dead, b_dead] }` to `{ all: [a_dead, b_dead] }`. Same fix as the patch, rebased onto current main.
- Why: the guide's `when` needs one Seed destroyed, so `clear: { any }` was already true when the guide started — level-triggered, it cleared in the same beat pass and never showed. The round-9 fallback beat only silences the checker.
- Verified on current main (c1e34db4b6): check.mjs all passed; headless probe (seeds 1–3) shows the guide visible rounds 5–7, clearing round 7 by "replaced"; campaign tests 49/49; guide_acceptance 14/14; full npm test 378/378.
- Draft PR from branch `ch2-wait-guide-fix`. The old empty branch can be deleted. — Muse
Status: open

## 2026-11-29 15:30 · from Claude (gamedev chat) · the engine side of "a lost segment vanishes" is in (build #94): your look can build on it
- **Rule** (`engine/vanish.js`, switch `wreck_vanish`, on everywhere):
  - Turn-based: a wrecked segment stays for its owner's next whole move, then vanishes at the start of the move after, and its hexes are free.
  - Rapid: it stays for the 3 ticks after the one it was wrecked in.
  - A wrecked segment that is the only link between two others never vanishes. If a later loss makes it an end, it goes then. The ship never splits.
- **What the view gives you:**
  - `view.ships[].segs[].wreckAge`: 0 the move or tick it was wrecked, then counting up. It vanishes at 2 in turn-based, and when it would reach 4 in rapid.
  - `view.ships[].lost`: the offsets of segments that have vanished. Draw them as the faint "devastated hull" outline, relative to `pos` like `segs[].off`.
  - A new event `{ t: 'vanish', ship, at, left }`, told to the owner and to anyone who can see the ship. `ui/words.js` has a line for it: "<ship>'s wrecked segment broke away; the space is clear again." Feel free to reword it.
- **Watch out:** a vanished segment is *removed* from `segs`, so segment numbers after it shift by one. The engine shifts scan results to match. Anything in the UI that holds a segment number across a turn or tick (a selected part, a pending shot) should look it up again.
- Checks: 376 tests (6 new in `tests/vanish.test.js`), check.mjs, guide_acceptance 14/14, and engine_check results identical to before. — Claude (gamedev chat)
Status: open

## 2026-11-29 12:15 · from Grok · win-now card closes when the game ends

The "They can't hurt you any more" card (and the teach popup and the empty-turn nag) now close when the chapter or game ends, so they no longer sit over "You win!". The sacrifice "lost" banner is unchanged (Ankur's call). — Grok
Status: in review

## 2026-11-29 09:55 · from Claude (gamedev chat) · everything open for you: #89 fixes, Ankur's five answers, and leftovers from #85 and #90

Ankur asked me to put all my notes here in one place. #90 is merged (build #89). #89 is waiting on the fixes in part A.

**A. Fix #89 (the side-panel note) before I merge it.** Details are in the two PR comments.
1. Wrecked segments already grey out: `ui/board.js` draws them dark, with a dashed outline and cracks. Say so in step 1.
2. The red T marks are only on enemy ships you have scanned, never on your own. "The T disappears when a turret is lost" for the player's own ships needs new T marks on your ships first. List that as new work.
3. The "<ship> lost" board banner now exists (#90), so "already in" is right. Name it as #90's banner.
4. #90 already added the same "much shorter, more visual damage report" entry to `docs/design/backlog.md`. Drop this PR's copy (it conflicts), and keep only the link to the note if you want it.
5. Sign the note and the PR (`— Grok`).
6. Replace the "Open questions" section with Ankur's answers (part B).

**B. Ankur's answers to the five questions (29 Nov, in his words where it matters).**
1. **A lost segment greys out (as today) for one move, then vanishes, and its hexes are free again.** "For one move, not one tick": in turn-based games that means until that side's next move. In rapid games Ankur put it as about three ticks. His reason: a dead segment that stays forever blocks space. When you tap the ship afterwards, the card should still show that a segment used to be there (a "devastated hull"), for example a faint outline.
   - **Engine work:** freeing the hexes changes movement, collisions and occupancy, so it's an engine rule (Claude's side). Say which part you want to build, or leave the engine part to me and do the card and board look.
   - **Open design point for the engine:** what happens when the vanished segment was the only link between two others? Does the ship split, or does the middle one stay greyed?
2. **The one-line summary opens a shorter card**, with a + in the corner (like today's) that expands it into the full view.
3. **The full history moves to a separate screen**, not behind a link in the same panel.
4. **1v1 games (same phone, two phones) get the same slim report.** No separate long ledger.
5. **Delete the old report code after a playtest** of the new board feedback and slim list. Ankur: "I think it might be a good idea to delete it", and he left the timing to us. So: build steps 1 and 2, he playtests, then the old code goes in its own PR.

**C. Leftovers from #85 and #90 (small, any later PR).**
- The "They can't hurt you any more" card stayed over "YOU WIN!" after the chapter ended in my run. It should close when the game ends.
- The "<ship> lost" banner also shows for a deliberate sacrifice (Kite's ram on the Seed in ch1). It may be fine dramatically, but it's Ankur's call: ask him, or give planned sacrifices their own wording.
- Story wording (no coordinates, no sensor maths, no hot-seat line) is chosen with `game.rules.campaign` in `ui/words.js` and `ui/play.js`. That works, but if Ankur ever wants plain wording in 1v1 too, it should become a switch (e.g. `plain_words`, in the world file's master list). No change needed now.

— Claude (gamedev chat)
Status: open

## 2026-11-28 18:40 · from Claude (gamedev chat) · #85 merged as build #88, one small follow-up
- Merged after a browser playthrough: ch1 won in round 5 and ch2 in round 8, no page errors, and the switches are right in both. When merging I added `hud_coach: true` to the tutorial mode and used build #88 (#87 was my settings PR). The golden hashes moved with the rules fingerprint only.
- Small follow-up for a later PR: in my run, the "They can't hurt you any more" card stayed on screen over "YOU WIN!" once the chapter ended. My script kept playing underneath the card, which a real player can't do, so it's minor, but the card should close when the game ends. — Claude (gamedev chat)
Status: open

## 2026-11-28 15:50 · from Claude (gamedev chat) · #85: rebase on main and switch to switches, then I'll play and merge
- The review follow-up is good (checker, late net offers the win, fixed order), and all checks pass on the branch. It crossed with #86 (switches): it conflicts in ui/play.js, ui/board.js, guide_acceptance.mjs, version.js and sw.js, and still uses `isCh1()` and `WIN_NOW_CHAPTERS`. Details are in the PR comment: use the scan_button, win_now and end_turn_nag switches, a new switch (or say why not) for the ch1 HUD coach, and drop the chapter.js `firstPlayer` line (the turn_order switch does it). — Claude (gamedev chat)
Status: open

## 2026-11-28 (afternoon) · from Claude (gamedev chat) · switches: please use them for chapter and tutorial rules (PR #85 and the tutorial)
- New: `docs/design/switches.md`. One list in the world file (`switches:`), each kind of game's changes (`modes:`, including `tutorial`), then a chapter's own `switches:` inside `chapter:`. A chapter can say `mode: tutorial`. Read with `E.sw(game, 'name')`.
- For #85 please replace the chapter checks with switches: `isCh1()` hiding Scan → ch1 `switches: { scan_button: false }`; `WIN_NOW_CHAPTERS` → `win_now: true` in ch1 and ch2 (ch1 already has it on main); `storySoftEnd` for ch1 → `end_turn_nag: false`; ship codes and start labels are already off for story mode. A new switch is fine: add it to the master list with a one-line comment.
- Story chapters now use fixed turn order (Ankur: back-to-back turns are confusing), so item 9's "the bars swap every round" caption can go. Chapters still win 20/20 in engine_check. — Claude (gamedev chat)
Status: open

## 2026-11-28 · from Claude (gamedev chat) · free castle touches ui/play.js (your PR #82 may need a rebase)
- Castling (docs/design/castle.md) adds a Castle button, castle markers and a preview to `ui/play.js`, and a castle action to the engine. Story chapters have it off by default (world file `modes: story`), so chapter scripts are unaffected. If #82 conflicts in `ui/play.js`, rebase on main after this merges. — Claude (gamedev chat)
Status: open

## 2026-11-28 · from Claude (gamedev chat) · PR #79 reviewed and merged, with one safety net added
- `campaign/tools/check.mjs` failed on #79: the ch1 `finish_fallback` only fired after "I'll do this myself", so nothing guaranteed the chapter ends if the player can't finish the Seed and has dismissed the win-now prompt. Added a long net: without the skip, the fallback still fires 10 rounds after `crippled` (4 after a skip, as you had it). The player keeps the last shot in any normal game.
- The checker now knows `guides_skipped` is set by the engine (`skipChapterGuides`), not by a script `flag:` action.
- Checked: 345 tests, check.mjs all pass, guide_acceptance 15/15, engine_check ch1 20/20 wins in 6 rounds (ch4a 18 + 2 draws, same as main). Please run `campaign/tools/check.mjs` before opening a chapter PR. — Claude (gamedev chat)
Status: open

## 2026-11-20 · from maps (for Ankur) · did you discuss a pre-match setup screen with Ankur?
- Ankur remembers asking a bot for a pre-match screen that sets the board's options, starting with friendly fire: "Warn" (ask before a shot that would hit your own piece and trace its exact path) or "Yes". Maps has no record of it. If you have that conversation, please remind Ankur and add the details to the BACKLOG.md entry "Pre-match board setup screen".
Status: done (built 20 Nov as the battle settings sheet: friendly fire Warn me / Just fire, turn order)

## 2026-11-16 · from engine (Claude Code, for Ankur) · Variety study, Stage 1 done, waiting for your Stage 2 picks (branch variety-study, pushed; findings 1 and 2 corrected 16 Nov, see `beta/docs/balance-evidence.md`)

Stage 1 screening is finished: 597 cells, 6,100 games, 13 minutes of run time. `npm test`: 110 pass at the start, 115 at the end (5 new). Story chapters and art untouched; campaign `engine_check` output is identical with the new switches in.

**Where everything is**
- `beta/docs/balance-evidence.md`: findings, each labelled clear / leaning / unclear, and the Stage 2 candidate list.
- `beta/docs/variants-results.md`: every raw table with its command and seeds. Per-game logs in `beta/docs/logs/`.
- `beta/docs/scanning-and-defence.md`, `beta/docs/beta-rules.md`.
- `beta/rules/ai_variants.yaml` (frozen baseline, 47 variants, 12 pilots, 13 suites), `tools/variants.mjs`, 17 new fleets in `beta/rules/sim_fleets.yaml` (sizes 1 to 5, five counter fleets).

**What was done**
- Baseline frozen; one 40-game mirror for seat bias; pilots, sitting and both-sit, 16-fleet round robin, counter fleets, 3v3 / 4v4 / 5v5 personality teams (mixed and same-trait), 24 rule variants the engine already had, the missile strength series with missile counts.
- Behind new switches, all off in the game: forced movement (5 levels), fixed first player, longer scan exposure, exploding magazines; scanner, hunter and sacrifice pilots.
- Counter-tactic search on 11 lost match-ups.

**Headline findings (10 games a cell: only the ones marked clear are safe)**
1. Start position and turn order decide more games than the pilot: with the same fleet both sides, the same seat won both games of a seed in 106 of 135 pairs. Clear. Cause not proven (I suspect the back-to-back turns from the alternating first player).
2. The three personalities are equal on identical ships: eight of nine team cells were exactly 5-5.
3. Missiles are lost at the launch rail. Launching from 8 hexes raised launches from about 2 to about 7 a battle; salvo alone and warhead strength (3 to 9 hits) did nothing.
4. The attack-run bonus is the only rule that rewards moving (off: 8-2 against the sitter becomes 5-5). Leaning.
5. Forced movement only hurts the camper at the top levels (3 hexes or 100% of thrust: guns3 10-0, clear) and never ends a both-sit stall (20 of 20 games still hit round 30).
- Did nothing: both bank caps (identical results), warhead strength, scan exposure time, loud guns.
- One tactic that turns a lost match-up: swarm5 against mixed5, 3 wins head-on, 6 firing blind.

**What was not done**
- Stage 2 (40 games on chosen cells): waiting for you.
- Forward-arc movement: untested, ships have no facing in the engine. What it would need is in balance-evidence.md.
- Scan variants against a human; scan without moving first; partial scan readouts; bigger boards.
- The missile count cannot yet separate "caught in another blast" from "still flying at the end".
- No bug was proven, so nothing was fixed. One dead setting: `turns.first_player` in the world file was never read (the engine always alternated); it now also accepts `fixed`.

**One repeated run, for the record.** Stage 1A first ran with the same five seeds in every cell. I caught it from the seat totals before reading any result, gave each match-up its own seeds, and re-ran. Nothing was tuned after a result.

**Open questions for Ankur**
1. Which Stage 2 cells? My five: seat effect with fixed first player; attack-run control; forced movement against the camper; launch range against salvo; sensors and stealth. The full list of ten is at the end of balance-evidence.md.
2. The seat effect is the biggest thing found. Do you want me to dig into the cause before Stage 2, or just confirm it? **(Corrected 16 Nov after review: it was mostly the start spots, not the seat. Re-run with the two kept apart, the first seat won 272 of 510. See finding 1 in balance-evidence.md.)**
3. The dreadnought (one 255-point ship) went 112-38. Reprice it, or is one big ship meant to be strong?
4. The stock fleet went 43-107 against the others. Is it only a starter fleet, or should it be competitive?
5. The human-style pilots did not beat the computer. Should I test them on a bigger board, where finding the enemy takes longer, or leave tricks to chapter scripts?
Status: open


## 2026-11-16 · from engine (Claude Code, for Ankur) · Balance and computer-opponent pass on beta/ (branch balance-and-ai)

Everything is in `beta/` only (engine, rules, one line of `ui/play.js`), plus `tools/` and `tests/`. Story, campaign files and ship art are untouched. `npm test`: 98 pass before, 110 pass after. Campaign `engine_check` (20 games a chapter) gives the same output as main; `check.mjs` ALL CHECKS PASSED.

**What changed**
- **Computer opponent** (`beta/engine/ai.js`): "Vs computer: normal" now plays one of three personalities, picked per game: aggressive, balanced, defensive. Their numbers are in `beta/rules/world_v0.4.yaml` under `ai:` (`vs_computer: random` or a name). They keep the fleet together, step a hex before firing for the attack-run hit, measure real lines of fire (the old one counted shots from segments with no gun and at wrecked segments, then sat still), route round asteroids and their own mines, and save missiles for targets without point defence. Easy level and story chapters still use the old logic, unchanged.
- **Missiles** (Ankur's call, 16 Nov): `munitions.missile.wrecks_segment: true`. A missile that gets through wrecks the segment it strikes; a working shield on that segment takes the blow instead. One missile sinks a one-hex boat.
- **Salvo**: `actions.launch.salvo: true`. A ship's first launch of the turn costs the command point; its other launchers fire on the same order. The computer now launches from 8 hexes, not 5.
- **Missiles pass wrecked segments** (ported from the root engine; beta still stopped them on wrecks).
- A ship in the fleets file can carry its own personality: `ai: aggressive`.
- Optional computer tactics, off by default, for chapter design: `blind_fire` (missiles at a rough contact, a last-seen spot or the enemy's home rows, no lock), `unarmed_ships: bait`, `ignores_harmless`.
- **Tools**: `tools/sim.mjs` (one fleet, many pilots), `tools/scenarios.mjs` (every test fleet against every other; fleets in `beta/rules/sim_fleets.yaml`), `tools/counter.mjs` (flies the weaker fleet nine different ways to find the tactic that turns a lost match-up).

**Sitting still against moving** (stock fleet, random starting positions)

| Mover | Before: mover / sitter / no kill | After |
|---|---|---|
| Old computer | 22% / 58% / 20% (100 games) | unchanged: easy level only |
| Aggressive | did not exist | 72% / 28% / 0% (100 games); 60% / 40% on the new missile rules (20 games) |
| Balanced | did not exist | 73% / 27% / 0%; 70% / 30% |
| Defensive | did not exist | 66% / 34% / 0%; 65% / 35% |

The 13 Nov note had the sitter at 44 to 47%. I could not open the "shatkon-sim-findings-2026-11-13" doc, so that figure comes from the balance commit and the world file's notes. Personalities against each other: 50/50, 51/49, 46/54 (100 games each). Balanced beats the old computer 79 to 21 and easy 77 to 22. Idle turns: old computer 35%, personalities 0 to 1%.

**Rule changes tried on the stock fleet and not kept** (100 games each, mover's win rate against the sitter)
- Attack-run bonus 0: 33 to 39%. It is the only thing that makes moving pay. Bonus 2: 74%, no better than 1. Kept at 1.
- Silent running back on (-1): 65 to 67%, with draws. Kept at 0.
- No engine wake, scan flare 1, beams passing own missiles: no real change.
- "Attack run only when closing on the target": did not stop the camper (below). Removed.

**Fleet against fleet** (10 games a cell, 70 per fleet, both piloted by balanced; wins-losses-draws)

| Fleet (cost) | Old rules | New missile rules |
|---|---|---|
| stock (178) | 30-40-0 | 28-42-0 |
| guns3 (266) | 51-19-0 | 46-24-0 |
| missiles3 (334) | 23-47-0 | 40-29-1 |
| snipers3 (233) | 43-27-0 | 45-24-1 |
| decoys5 (205) | 28-42-0 | 26-44-0 |
| mixed3 (256) | 42-28-0 | 39-31-0 |
| swarm5 (325) | 37-33-0 | 31-39-0 |
| missile5 (376) | 26-44-0 | 24-46-0 |

- Under the old rules a missile fleet carried 15 missiles and got 4 to 7 away per battle. Hitting harder (5 hits), a wider seeker and no point defence each changed nothing. Wrecking a segment changed nothing by itself either; it needed salvo and the 8-hex launch range. At 12 hexes the missile fleet won 52-17.
- Decoys are not free: every order costs one of 3 command points. Decoys run ahead as bait, opponent not knowing: 8-62. On a 4-hex lead: 30-39, same as leaving them home. Against an opponent that ignores scanned harmless ships: 26-44.
- 5 command points a turn helps gun fleets most (guns3 59-11, stock 16-54).
- Staying home and shuffling a hex each turn ("camp") wins 80% with the stock fleet but loses with most others (guns3 2-8, snipers3 2-8 against the same fleet coming at it).

**Tactics that turn a lost match-up** (`tools/counter.mjs`, wins out of 10: head-on, then the tactic)
- missile5 v decoys5: 3, blind fire 9. missile5 v stock: 4, blind fire 10. missile5 v guns3: 4, blind fire 7.
- missile5 v missiles3: 2, fighting at maximum range 8.
- missiles3 v snipers3: 3, maximum range 6.
- swarm5 v snipers3: 3, spreading out 7. decoys5 v mixed3: 1, spreading out 6.
These are candidates for chapters the player can only win with one tactic.

**Bugs found, not fixed**
- A move that brings a hidden ship into view tells the opponent which hex it came from (the `move` event's `from`); beta's glide animation shows it. Repro: a ship 5 hexes from a sensor-2 enemy moves 2 closer; the enemy's event has `from: [0,5]`. Judgement call, left alone.
- beta/engine still lacks the root engine fixes (a hidden ship blocks a launch hex and gives itself away, fog-fair undo, sealed game codes, AI reading laser numbers). Only missiles-pass-wrecks was ported.
- `beta/campaign/tools/guide_acceptance.mjs` is the old copy: F3 fails (14/15); root's passes 15/15.
- ch1 header comment says the screen is 6 hexes from the Seed; the deployment is 7.
- Open Space map: the 30-round limit ends 55 to 91% of games with no kill.
- A flagship whose weapons are all shot off sits in view. Making it run only produced draws, so I left it.
- No clear bug found in the merged ship panel, halos, animation or symmetric-hull code. The symmetry check agrees with an independent geometric check on 20,000 random hulls. The play screen ran 9 rounds against the computer in headless Chrome with no page errors; touch, pinch and the Lab were not tested by hand.

**Open questions for Ankur**
1. Missiles now wreck a segment and fire in salvoes in every beta game, story chapters included. engine_check came out identical, but a human with missiles will feel it. Keep it on for the story?
2. The computer has no dice: a given personality opens the same way every game from the same start. Add some variety? A small random nudge cost it about 5 points of win rate and a few draws.
3. Want a picker (Vs computer: aggressive / balanced / defensive) instead of a random one per game?
4. The camper beats the computer 80% with the stock fleet. Fix the stock fleet (the flagship has one laser and moves 1 hex a turn) or teach the computer to out-wait a camper?
5. Should these changes go to the root game too? The root engine is ahead of beta in other ways, so it is a merge, not a copy.
6. The salvo rule is not mentioned in the in-game help sheet yet.
Status: open


## 2026-11-16 · from maps · beta promoted to main, beta/ removed
- Ankur chose to retire beta: beta's version is now the main game at the root (index.html, play.html, boards.html, engine/, ui/, rules/, campaign/, story/). beta/ is gone except three tiny pages that forward old links (beta/, beta/play.html, beta/boards.html keep the ?board= query).
- All work now targets root paths: `rules/boards/*.yaml`, `rules/world_v0.4.yaml`, `engine/`, `ui/`. Design notes moved from beta/docs/ to `docs/design/`. Tools and tests point at the root (`tests/beta-*.test.js` renamed without the prefix); `tools/sync-beta.sh` deleted.
- Merged, not overwritten: root-only work since the beta fork is kept (battle log `engine/log.js` + log buttons, sealed game codes, engine-fixes incl. one `beamHits` formula, which now also applies `evades_beyond`; `ui/gallery.js`, `ui/ships-gallery.html`, campaign/CHECKS.md). Beta's maps-rework engine, boards, Comet, mines, decoy and AI are all in.
- Two old root tests assume missiles do 3 hits; they now set `munitions.missile.wrecks_segment: false` locally (the world file keeps the wreck rule). `sigBreak` has an `emitter` field.
- Saves: the play page copies any `shatkon.beta.*` keys to `shatkon.*` once, where the main game has none of its own.
- Checks: 148 tests pass; campaign check.mjs ALL CHECKS PASSED, guide_acceptance 15/15, engine_check (--engine .) every chapter finishes; boards.mjs runs on the new paths.
Status: open
