# Shatkon Documentation

A tree first, prose later.

This is a skeleton for the Shatkon documentation refactor: every planned page appears as a heading plus one line, so the shape of the tree can be judged before any page is written in full. One page is already written in full — The game in ninety seconds, first page of Module 1. Pick a module below to walk its pages.

The tree is drawn from the repo as it stands — main aad2a6c, 30 Nov 2026 — including the work that landed in PRs #86–#97. Each page carries its sources and a status tag: whether the material already exists in a repo doc, is a gap no prose covers yet, or is new from those PRs.

### Numbers come from the rule files.

Every number in these docs comes from the rule files (rules/world_v0.4.yaml and friends), never typed from memory. The Field Manual went stale exactly this way — it was generated 14 Nov 2026 and nobody re-ran its generator, so its numbers drifted from the engine. If a number here disagrees with the rule file, the rule file is right.

### Rules pages you can play with.

Every rules page gets something to play with — a worked example, a step-through, or a calculator — not just something to read. The pattern is the Field Manual's 'Find them. Hit them first.' step-through, and the Mines page's 'try an approach' calculator, which walks an approach down hex by hex.

### Logo — reference only.

The Field Manual's logo section, 'One hexagon, drawn with 21 lines' — the game's hexagon logo, its fractal and motif kit — is fun and instructional, but not part of this tree. Read it in the original page: [docs/index.html](index.html) (https://github.com/yadavankur/Shatkon/blob/main/docs/index.html).

## The tree

8 modules, 52 pages: 26 Existing, 18 Gap, 8 New.

### Module 1 — The game

What Shatkon is, how to play it, and how a game is won.

- [The game in ninety seconds](game/the-game-in-ninety-seconds.md) — Two fleets, fog of war, command points — the whole game before a single detail. (New)
- [What Shatkon is](game/what-shatkon-is.md) — A two-player tactical hex-board game: chess meets fog of war meets space meets battleship. (Exists)
- [The three paths](game/the-three-paths.md) — Story, Campaign and Vs play, and how they differ. (Gap)
- [How to play](game/how-to-play.md) — The Field Manual: the player-facing rules and controls. (Exists)
- [Winning and losing](game/winning-and-losing.md) — Win conditions, and why they vary by mode. (Gap)
- [The boards at a glance](game/the-boards-at-a-glance.md) — The ten boards and what each one is for. (Exists)
- [Words of the trade](game/words-of-the-trade.md) — The shared vocabulary of the game — flagship, segment, bay, mount, flare, fuzzy contact, and the rest — one entry per term when written in full. (Exists)

### Module 2 — Rules

The mechanics, as the YAML rule files define them.

- [The rule files](rules/the-rule-files.md) — The numbers live in YAML (world_v0.4.yaml and friends), not in prose. (Exists)
- [Movement & command points](rules/movement-and-command-points.md) — How ships move and what a turn costs. (Gap)
- [Lasers](rules/lasers.md) — Range, blocking, and damage by distance. (Gap)
- [Missiles](rules/missiles.md) — Launch, flight, and interception. (Gap)
- [Mines](rules/mines.md) — Cheap weapons, expensive clearance; what a scan reveals — now in the repo as its own rules page. (Exists)
- [Scanning & sensors](rules/scanning-and-sensors.md) — What a scan finds, and what it reveals about the scanner. (Exists)
- [Defence](rules/defence.md) — Shields, plates, and intercepting missiles. (Gap)
- [Turn order & first mover](rules/turn-order-and-first-mover.md) — Who moves first, and why it is fixed now. (Exists)
- [Castle](rules/castle.md) — The free castle: secretly move your flagship before the first action. (Exists)
- [Secret starts](rules/secret-starts.md) — How many starting layouts each board allows. (Exists)
- [Wrecked segments vanish](rules/wrecked-segments-vanish.md) — A lost segment greys out for one move, then frees its hex. (New)
- [Damage & the core](rules/damage-and-the-core.md) — When a segment takes a hit, the damage goes to the working part with the lowest layer number first — shields (layer 1) before armour (2), armour before guns (3), guns before the bays (4–5), and the core (layer 6) last — so the periphery protects the core. A hit that finds nothing left to damage wrecks the segment. (Gap)

### Module 3 — Ships & boards

The fleet, and the ten boards it fights on.

- [Ship anatomy](ships-boards/ship-anatomy.md) — A segment is 3 bays (the guts) + 3 mounts (the skin) = 6 cells that tile the hexagon exactly; the layer order of its parts is the damage order — the outer parts die first and the core dies last. (Gap)
- [The ship catalogue](ships-boards/the-ship-catalogue.md) — Every ship and what it does. (Gap)
- [The ten boards](ships-boards/the-ten-boards.md) — Layouts, starts, and what each board tests. (Exists)
- [Board balance](ships-boards/board-balance.md) — Sims, the 10–30 win range, and Pawn Storm. (Exists)
- [Maps rework](ships-boards/maps-rework.md) — What the engine did with the ten new boards. (Exists)

### Module 4 — Modes

Story, Campaign, and the experimental ways to play.

- [Story chapters](modes/story-chapters.md) — Scripted chapters that teach as you play. (Exists)
- [Campaign](modes/campaign.md) — Escalating challenges, one new thing per round, no skipping ahead. (Gap)
- [Rapid](modes/rapid.md) — A fast game like rapid chess. (Exists)
- [Frontier](modes/frontier.md) — Rapid plus an economy. (Exists)
- [Three-player](modes/three-player.md) — Free-for-all, smaller fleets. (Exists)
- [Experiments](modes/experiments.md) — Simultaneous play and other trials. (Gap)

### Module 5 — The computer

How the computer opponents play, and how they're tested.

- [The stock AI](computer/the-stock-ai.md) — How the computer plays. (Exists)
- [Muse, the hunter](computer/muse-the-hunter.md) — A second personality, built from scratch. (Exists)
- [Self-play harness](computer/self-play-harness.md) — How AIs are tested against each other. (Gap)
- [Balance evidence](computer/balance-evidence.md) — The variety study and what it found. (Exists)
- [AI pieces](computer/ai-pieces.md) — Mines, missiles, decoys, Comets and drones, as the computer uses them. (Exists)

### Module 6 — The interface

The play screen, its panels, guides, and settings.

- [The play screen](interface/the-play-screen.md) — Board, turn panel, and action buttons. (Gap)
- [Report, log & settings](interface/report-log-and-settings.md) — The side panel, and the plan to shrink it. (New)
- [Guides & teaching](interface/guides-and-teaching.md) — How to Play, the mini tutorial, and the pointing hand. (New)
- [Settings & options](interface/settings-and-options.md) — Changed rows only, and the collapsed Tuning section. (New)
- [Switches](interface/switches.md) — One list, three levels: world, mode, board. (New)
- [Win-now](interface/win-now.md) — The take-the-win card and when it closes. (New)

### Module 7 — Building & testing

The repo, the engine, and the checks that keep it honest.

- [Repo layout](building/repo-layout.md) — Where everything lives. (Exists)
- [The engine, file by file](building/the-engine-file-by-file.md) — What each part of engine/ does. (Gap)
- [The checkers](building/the-checkers.md) — check.mjs, guide_acceptance, engine_check. (Gap)
- [Board sims](building/board-sims.md) — tools/boards.mjs and the 10–30 range. (Gap)
- [Tests & builds](building/tests-and-builds.md) — 390 tests and the BUILD number. (Gap)
- [Handoff](building/handoff.md) — How the bots work together. (Exists)
- [Keeping the docs true: numbers from the YAML](building/keeping-the-docs-true.md) — Every number in these docs is read straight from the YAML rule files, never typed from memory — the Field Manual states that rule in its own footer, then went stale anyway: generated 14 Nov 2026 and never regenerated, so its numbers drifted from the engine. (New)
- [Make your own: maps, ships, chapters, scenes](building/make-your-own.md) — Everything in Shatkon is data — the formats the engine and the story player read, with checklists the existing content already follows. (Exists)

### Module 8 — What's next

The backlog, open decisions, and unbuilt proposals.

- [The backlog](next/the-backlog.md) — The one to-do list. (Exists)
- [Open questions](next/open-questions.md) — Decisions waiting on Ankur. (Gap)
- [Proposals](next/proposals.md) — Thrust and tow, and other ideas not yet built. (Exists)

The Field Manual ([docs/index.html](index.html)) stays as reference, as the old doc — the new docs reference it, they don't replace it.

Status tags: Exists — material already lives in a repo doc. Gap — no prose doc covers this yet. New — landed in the last few PRs (#86–#97).
