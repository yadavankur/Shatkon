# Handoff for Muse: Moss's flashback opening

1 December 2026. Read this file and the paths it names; you don't need any chat history. Sign your work **— Muse**. Leave notes for Game Dev Story in `handoff/to-gamedev.md`.

## This round (small)

Write **2–3 short panels** that open Moss Okafor's flashback. Stop when the training world opens and Nanda is there as Moss's student. Do not write the rest of chapter 4B, the escape, game mechanics, or engine wiring. Open a PR for Ankur to review; **do not merge it**. If something is unclear, ask in the PR body rather than guess.

## 1. How the story is built

The playable campaign lives in two folders that talk to each other by scene id.

**`story/`** is the cutscene pack: dialogue, portraits, stages, ship pictures, and a standalone player.

- Source of truth for the dialogue and the data files is `story/tools/build_story.py`. After you edit it, run `python3 story/tools/build_story.py` (from inside `story/` it is `python3 tools/build_story.py`). That regenerates `characters.json`, `stages.json`, `barks.json`, `ships.json` and `story/scenes/*.json`. Don't edit the generated JSON alone, or the next rebuild will wipe it.
- Scene files are `story/scenes/<id>.json`. The list is `story/scenes/index.json`. Preview them in `story/demo.html` (serve the repo root, for example `python3 -m http.server`, then open `/story/demo.html`). The runtime is `story/player.js` and `story/bark.js`.
- Characters, stages and ships: `story/characters.json`, `story/stages.json`, `story/ships.json`. Portraits live in `story/img/portraits/`, stages in `story/img/stages/`, ships in `story/img/ships/`.
- A spoken line looks like `{ "speaker": "engineer", "expression": "worried", "text": "…" }`. Also used: `via: "comms"`, `glyphs` (Weave only), `{ "speaker": "narrator", "text": "…" }`, `{ "stage": "…" }`, `{ "effect": "shake|flash|glitch|fade_out" }`, `{ "show_ship": "…" }`, `{ "hide_ship": true }`. Choice scenes follow the schema in `story/scenes/ch4_fork.json` (`choice.prompt`, `options` with `id`, `label`, and optional `then`).
- Pack notes and ids: `story/MANIFEST.md`. Tone, palette, sizes and prompt templates: `story/STYLE.md`.
- Check: `node story/tools/verify.mjs`. It already inspects every `scenes/*.json` file, so new scenes are included. Add new ids to `story/scenes/index.json` and to the scene table in `story/MANIFEST.md`.
- **Important:** verify currently errors if `finch_pilot` (Nanda), `wren_pilot` (Sefa) or `kite_pilot` (Dov) speak, appear in the cast, or have their ships shown in any scene whose id is not `ch1_…`, because they die in chapter 1. A flashback will trip that rule. Relax it only for clearly named memory/flashback scenes (for example ids starting `ch4b_`). Do not let them speak in present-day scenes after chapter 1. Verify also forbids gendered honourifics, and he/she/him/her on lines that mention the captain or Vey.

**`campaign/`** is the chapter map and the battles.

- The map is `campaign/campaign.yaml`. Nodes: `ch1` First Contact → `ch2` Quiet Water → `ch3` The Splitting, which forks to `ch4a` Ashfall and `ch4b` The Long Dark, then `ch5` The Bloom. After chapter 3 the fork scene `ch4_fork` plays. Choosing The Long Dark plays a talk-down, greys the node as **"Signal lost"**, and asks again; only Ashfall can be chosen. `ch4b` is `locked: true` with `locked_text: "Signal lost"` and has **no chapter file yet**.
- Each playable chapter (`campaign/chapters/ch1_first_contact.yaml`, `ch2_quiet_water.yaml`, `ch3_splitting.yaml`, `ch4a_ashfall.yaml`, `ch5_bloom.yaml`) has a `scenes:` block: `intro`, `win` (one id or a list), `lose`, and for chapter 5 `tbc: ch5_cliff`. Mid-battle scenes are triggered from the chapter script with `- scene: <id>`.
- Campaign check: `node campaign/tools/check.mjs` (notes in `campaign/CHECKS.md` and `campaign/MANIFEST.md`). You should not need to change campaign files this round.

**The Workshop scene editor** (`tools/scene-editor/`, with a README in that folder) is a **different** tool. It edits the trainer's 83 starter tutorial scenes. Poses are numbered simply (`01`–`23`, plus a few variants) so an export is just a pose id and the line you wrote; the thumbnails are only there so you can recognise each pose. It does not edit campaign story JSON. Don't put this flashback into that editor. The campaign story uses the portrait and stage style in `story/STYLE.md`.

## 2. Art and visual style

Read and follow `story/STYLE.md` in full. In short:

- Painted, semi-realistic sci-fi concept art; no photo look, no anime. Cool blue rim light from the left, warm gold key from the right. Human interiors are navy and brass; Weave spaces are crimson-violet and hex-celled.
- Palette: space `#070b16`, human gold `#e8c15a`, human blue `#5cc8ff`, Weave crimson `#dc2850`, Weave violet `#9646e6`. Moss's accent is `#f08a4b`. Standing game colours: teal/blue neon for the player, purple/pink/crimson-violet for the Weave. Hulls are strictly hexagonal.
- Portraits: 768×1024 WebP, transparent, under 150 KB; ordinary characters need all six expressions (`neutral`, `determined`, `worried`, `smile`, `shock`, `hurt`). Stages: 1920×1080 WebP, under 350 KB, no people and no baked-in text (generate at 1280×720, then upscale with Lanczos and an unsharp mask as STYLE.md describes). Prompt templates are in that file.
- Tone: hopeful, PG-13, short lines (about 140 characters, two lines on a 360-pixel phone). One joke at most per scene, usually from Moss or Teo.
- **Captain Vey is never gendered** (no he/she/sir/ma'am; address them as Captain or Vey). **Li uses they/them.**
- **Losses stay dead.** Nanda, Sefa and Dov die in chapter 1. A flashback is memory, not a return. Never use Ankur's sketches as art.

## 3. Where the story stands

Chapter 5, The Bloom, ends on `story/scenes/ch5_cliff.json`. Do not rewrite it. The last beats are:

- Narrator: "Kestrel drifts toward the Bloom, its seam burning crimson."
- The Weave, glyphs: "[partial translation] WELCOME HOME, LITTLE CELL."
- Moss: "I'm sorry. Captain, I'm so sorry."
- Vey: "It's not your fault, Moss. Keep cutting. Cut anything."
- Narrator: "Behind them, Halcyon turns: every engine lit, nose pointed at Kestrel."
- Li, on comms: "See you at Meridian, Vey."
- Narrator: "End of Chapter Five."

The campaign marks this as to-be-continued.

## 4. Ankur's new direction (decided 1 December 2026)

This replaces the old, unwritten idea that Li would fuse a ship and be trapped ("Li's sacrifice").

What happens next (later work; not all yours this round):

1. Li puts Halcyon **between Vey and the Bloom** and uses a jammer. This is heroic; **Li is not trapped**. The existing chapter 5 script already shows Halcyon turning toward Kestrel, so it needs no rewrite. The jammer itself is mostly a later game-mechanics change, not yours now.
2. Vey uses that opening to **fall back into chapter 4B, The Long Dark**. The Weave blocked its entrance side but never imagined humans would fall back; they assumed they would annihilate the fleet quickly. That is why the node has been sitting on the map as "Signal lost" since chapter 3.
3. In The Long Dark, chief engineer **Moss Okafor** panics. Her past memories come together as a flashback montage that interrupts the story's flow — this is where proper training happens. The flashback is her time training **Nanda** (Priya "Nanda" Nandakumar, character id `finch_pilot`, escort Finch; she dies in `ch1_finch_down`). At the end of the montage, Moss uses those memories to find a way to escape.

Cast reminder: Moss is `engineer` (she/her is fine). Li is they/them. Vey has no gender.

## 5. This round's task

Using the existing visual style, write only the opening of that flashback, about **two or three panels**:

1. Moss becomes scared.
2. She says something to herself.
3. A message appears that offers the player the option to go into a training world. The training world then opens, with Nanda as Moss's student.

**Stop there.** Do not write the training montage itself, the escape, the rest of 4B, or any campaign or engine wiring. Do not unlock `ch4b` or add a chapter yaml yet.

Deliver:

- Scene JSON in the existing format, generated from `story/tools/build_story.py`. Suggested id prefix: `ch4b_…`. Add the ids to `story/scenes/index.json` and `story/MANIFEST.md`.
- Any new portraits or stages, matching `story/STYLE.md`. If you reuse an existing stage (for example `kestrel_engine_bay`) or Nanda's existing portraits, say so. If you invent a younger-student look or a new training-world stage, follow the size and prompt rules.
- Run `node story/tools/verify.mjs` (and `node campaign/tools/check.mjs` if you touched campaign files, which you shouldn't need to).
- Open a PR for Ankur to review. **Do not merge.** Ask questions in the PR body rather than guess. Likely ones: can the player decline the training-world offer, or is it only a way in? New training-world art, or reuse an existing stage? New student portraits for Nanda, or her current ones used as memory?

## 6. Reply path

When you're done, add a short entry at the **top** of `handoff/to-gamedev.md` (PR link, what you wrote, what you asked Ankur). Don't use this file as your inbox.

— Grok
