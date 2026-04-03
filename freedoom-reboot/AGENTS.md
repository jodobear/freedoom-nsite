# AGENTS.md — Freedoom Nsite Reboot

## Mission

Create a new Freedoom nsite implementation from scratch on a new branch. Do not keep the current architecture alive out of inertia.

## Read order

1. `01-REBOOT-CHARTER.md`
2. `02-IMPLEMENTATION-SPEC.md`
3. `03-EXECUTION-PLAN.md`

## Non-negotiable rules

- Start on a **new branch**.
- Do **not** implement the reboot on `master`.
- Keep `master` as the untouched baseline while reboot work happens elsewhere.
- Create the reboot branch **before** making reboot changes.
- Treat the current implementation as **disposable**.
- It is acceptable to delete large parts of the current codebase.
- Do **not** preserve a file, dependency, adapter, or architectural choice unless it is still the best choice for the new implementation.
- Do **not** let the existing `cloudflare/doom-wasm + custom NippleJS` approach shape the new design.
- Preserve only what is clearly reusable and low-risk:
  - deployment scripts
  - relay/env config
  - branding/assets
  - docs that remain correct

## Locked choices

- Product: **Freedoom nsite**
- Preferred reboot branch: **`rebuild/freedoom-mobile-first`**
- Runtime target: **the wasm-doom runtime used by WAD Commander**
- Runtime fallback: **Dwasm only if the exact WAD Commander-line upstream repo and commit cannot be pinned quickly and cleanly**
- Runtime rejection: **cloudflare/doom-wasm is out unless both primary lanes fail with documented evidence**
- Shell: **TypeScript**
- Nostr stack: **Applesauce**
- Deployment target: **static site / nsite**
- Mobile requirement: **must use existing touch controls from the runtime or its lineage**
- Mobile target: **phone landscape required, tablet landscape required, portrait is not a gameplay target in v0.1**
- Desktop requirement: **must remain first-class**
- Leaderboard posture: **signed identity, honor-system scores, no replay verification in v0.1**
- v0.1 features:
  - Freedoom default
  - mobile + desktop
  - Nostr login
  - publish score
  - BYO IWAD
  - PWAD support
  - curated mod page
  - top-10 leaderboards

## Open research allowed

Codex may research:
- the exact repo/fork/commit to adopt from the WAD Commander-line wasm-doom runtime
- the narrowest way to extract gameplay results
- how to package Freedoom content cleanly
- whether any current repo pieces are worth preserving

Codex may **not** reopen:
- whether to keep the old touch implementation
- whether to stay on cloudflare/doom-wasm by default
- whether to do a clean branch
- whether gameplay should work in portrait
- whether v0.1 should block on replay verification

## Shell/runtime boundary

The shell may:
- embed the runtime
- resize the runtime
- style outer chrome
- add Nostr, login, leaderboard, and score UI outside the play area
- pass files and options into the runtime

The shell may **not**:
- replace the runtime's touch controls
- remap core touch gestures
- insert a second joystick layer on top
- translate touch into fake mouse or keyboard input unless the runtime requires a tiny compatibility shim

## Delivery style

Keep docs and plans concise. Prefer one clear decision over many flexible options.
