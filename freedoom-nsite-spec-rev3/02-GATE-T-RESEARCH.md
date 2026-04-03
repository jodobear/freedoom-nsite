# Gate T — Doom Engine + Touch Selection Gate

## Status
Mandatory. Blocks v0.1 implementation.

Approved execution mode:
- two parallel minimal spikes
- active engines: `cloudflare/doom-wasm` and `GMH-Code/Dwasm`
- shared touch baseline: external TS overlay using `NippleJS`
- convergence rule: choose one engine immediately after comparison

## Purpose

Choose the correct:
- Doom engine baseline
- touch/input solution
- JS/WASM integration strategy

This gate exists so the coding agent does **not** make hidden product decisions during implementation.

## Outcome required

Gate T is complete only when the repo contains a written decision naming:

1. chosen engine baseline
2. chosen touch strategy
3. rejected alternatives
4. measured constraints and limitations
5. the adapter interface the TS shell will depend on

## Hard constraints for candidate selection

The chosen path must be as close as possible to:

- **WASM runtime**
- **TypeScript application shell**
- **static deployment**
- **mobile + desktop playability**
- **Freedoom compatibility**
- **BYO IWAD support**
- **PWAD support**

## Approved Gate T execution mode

Gate T should not be resolved by a paper-only comparison and should not become two long-lived engine implementations.

Do this instead:
- build one small spike for `cloudflare/doom-wasm`
- build one small spike for `GMH-Code/Dwasm`
- compare both against the same rubric
- stop work on the losing lane immediately after the verdict

## Approved touch direction

Touch is no longer an engine-selection shortcut by itself.

During Gate T:
- prefer engine-native touch only if it is already acceptable for shipping
- otherwise use an external TypeScript touch overlay
- primary joystick library: `NippleJS`
- fallback joystick library: `Mana Potion`
- do not custom-build joystick math during Gate T unless both libraries fail

## Candidate shortlist

### Candidate A — `cloudflare/doom-wasm`
Use this as the first active spike candidate.

Why it is shortlisted:
- clean browser/WASM Chocolate Doom baseline
- explicit web integration surface
- explicit stdout protocol for integration messages
- public browser demo uses dual virtual joysticks
- clearer shell-owned touch path than most hobby ports

Why it is attractive:
- strongest documented browser integration story
- easiest engine to pair with a TypeScript-owned touch overlay
- best fit for a v0.1-first, mobile/static-site-safe spike

Risks:
- no documented native touch path in the engine itself
- Chocolate Doom compatibility may narrow curated mod headroom
- docs assume `doom1.wad` examples, so Freedoom packaging must be adapted

### Candidate B — `GMH-Code/Dwasm`
Use this as the second active spike candidate.

Why it is shortlisted:
- browser/WASM
- explicit Freedoom compatibility in repo docs
- explicit PWAD support in repo docs
- local saving support
- good browser deployment story
- runtime arguments supported through URL/query convention

Why it is attractive:
- very feature-rich
- strong WAD stack handling
- stronger content-compatibility lane than Chocolate Doom
- good fallback if `doom-wasm` is too restrictive

Risks:
- multiplayer support not present
- integration hooks are less obviously documented than `doom-wasm`
- touch path must be verified in prototype, not assumed from site UX
- result extraction path is less explicit

### Reference-only candidate — `lazarv/wasm-doom` lineage
Do not spend spike effort on this unless both active candidates fail or a human explicitly re-opens it.

Why it is shortlisted:
- it is a browser/WASM Doom engine
- community references describe it as the source port used by WAD Commander
- the community documentation around that lineage claims mobile compatibility and touch support

Why it is attractive:
- strongest apparent native-touch story on paper
- closest conceptual match to the product requirements

Risks:
- repo surface is sparse
- direct documentation is too thin
- maintenance and API claims are too uncertain for an active spike lane

### Reference-only path — UnoDOOM
Do not select as the primary path unless explicitly approved by a human.

Why it is reference-only:
- great proof that touch controls can work
- excellent mobile-first control ideas
- but it shifts the stack toward C#/Uno rather than WASM + TS

Use it only as:
- touch UX inspiration
- overlay design reference
- mobile control layout reference

## Evaluation rubric

Each candidate must be scored against these criteria:

| Criterion | Weight | Notes |
|---|---:|---|
| Static deploy friendliness | 5 | Must work as a static site |
| Freedoom boot path | 5 | Must boot bundled Freedoom cleanly |
| BYO IWAD support | 5 | Local file flow required |
| PWAD support | 5 | Multiple PWAD ordering required |
| Mobile touch feasibility | 5 | Must be realistically playable |
| Desktop input quality | 4 | Keyboard/mouse required |
| JS integration hooks | 5 | Need observable lifecycle/state |
| Result extraction feasibility | 5 | Need score/time/map/run end extraction path |
| Save persistence | 3 | Desirable for user experience |
| Bundle size / perf | 3 | Prefer smaller and faster |
| Licensing clarity | 5 | Must be shippable with Freedoom |
| v0.4 multiplayer path | 2 | Nice-to-have, not a v0.1 blocker |

## Required Gate T prototypes

For each active spike candidate, build a **minimal evaluation prototype**.

Each prototype must prove or disprove:

- can render in browser
- can load bundled Freedoom
- can load local IWAD
- can load at least one PWAD
- can be controlled on desktop
- can be controlled on mobile or can accept an external TS overlay
- can expose enough JS-visible state for score submission

The touch baseline for both spikes is:
- `NippleJS` dual-stick overlay
- shell-owned action buttons
- shell-owned HUD hit zones and safe-area layout

## Required prototype artifacts

For each active candidate create:

1. `docs/gate-t/<candidate>/notes.md`
2. `docs/gate-t/<candidate>/capabilities.md`
3. `docs/gate-t/<candidate>/limitations.md`
4. a tiny prototype branch or demo scaffold
5. a short verdict

## Mandatory questions Gate T must answer

### Engine questions
- How is the engine booted?
- How are WAD files loaded?
- Can multiple PWADs be loaded in a deterministic order?
- Can the engine be paused/restarted without a full page reload?
- Can the engine publish useful events or logs to JS?
- If not, where will instrumentation be added?

### Touch questions
- Does the engine already provide usable touch controls?
- If yes, are they acceptable for shipping?
- If no, can a TS overlay inject inputs reliably?
- Can the overlay work on iOS Safari and Android Chrome?
- Does the solution interfere with menus, weapon switching, map, use/open, and fire?

### Score extraction questions
- How do we know a run ended?
- How do we know what board the run belongs to?
- How do we capture score/time/kills/items/secrets?
- Can we distinguish a clean supported mode from arbitrary debug/cheat states?

## Active comparison order

Both approved spike candidates should be evaluated in parallel:

1. Candidate A — `cloudflare/doom-wasm`
2. Candidate B — `Dwasm`

Reference-only:
- `wasm-doom` lineage
- UnoDOOM

## Tie-breaker rule

If both active spike candidates pass the minimum rubric, choose the engine that best serves v0.1 simplicity:

- cleaner browser/TS integration
- safer mobile/static-site behavior
- less engine-specific surgery for score/result extraction
- less risk in the shell-owned touch path

## Expected likely outcomes

### Preferred outcome
Choose a browser-native WASM engine that pairs cleanly with the approved TS overlay path and can be instrumented without excessive engine surgery.

### Acceptable fallback
Choose the more content-capable engine if the cleaner engine proves too restrictive or too difficult to instrument.

### Unacceptable outcome
Choose a non-WASM runtime just because touch is easier.

## Exit criteria

Gate T passes only if all of these are true:

- one engine is chosen explicitly
- one touch path is chosen explicitly
- one fallback engine is documented explicitly
- one touch-library baseline is documented explicitly
- the chosen path is documented
- there is an `EngineAdapter` contract
- there is a migration/fallback note if the chosen path later fails
- the human could read the verdict and understand why the choice was made

## Deliverable template for the final Gate T decision

Create:

`docs/gate-t/FINAL-DECISION.md`

Required sections:
- Selected engine
- Fallback engine
- Selected touch path
- Selected touch library
- Why selected
- Why alternatives rejected
- Known limitations
- Required adapter contract
- Spike comparison summary
- Risks to watch in v0.1
