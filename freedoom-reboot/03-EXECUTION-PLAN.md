# Execution Plan

## Phase 1 — Branch and reset

1. create the reboot branch before making reboot edits
2. verify reboot work is not happening on `master`
3. keep `master` as the untouched baseline
4. inventory the current repo
5. mark code as:
   - keep
   - maybe keep
   - delete/archive
6. remove or quarantine code tied to the old touch path

Use `rebuild/freedoom-mobile-first` unless that name is unavailable.

## Phase 2 — Runtime adoption

1. pin the exact WAD Commander-line `wasm-doom` upstream repo and commit
2. if pinning fails quickly and cleanly, switch to `Dwasm`
3. prove:
   - mobile controls work
   - desktop works
   - Freedoom loads
   - PWAD loading is feasible
4. document the minimal patch plan

## Phase 3 — Shell scaffold

Build the TypeScript shell around the runtime:

- app shell
- mobile-safe layout
- rotate-device screen for portrait gameplay
- content picker/load UI
- Nostr login flow
- publish-score flow
- leaderboard page
- curated mods page

## Phase 4 — Score bridge

Implement the thinnest possible bridge from runtime to shell:

- run start
- map complete
- death/fail
- score/time/stats snapshot
- runtime/build/asset hashes needed for signed score events

If the runtime cannot expose full stats immediately, ship a smaller truthful board first.

## Phase 5 — Polish

- desktop QA
- mobile QA on iPhone Safari landscape
- mobile QA on Android Chrome landscape
- tablet QA in landscape
- no-scroll/no-zoom gameplay area
- safe-area handling for browser UI, notches, and home indicators
- clean error handling for missing content
- relay failures handled cleanly

## Acceptance checklist

- reboot branch exists
- reboot work was not implemented on `master`
- `master` remained the untouched baseline during reboot work
- old touch implementation no longer drives the product
- runtime touch controls are intact and authoritative
- Freedoom launches
- mobile is playable in landscape
- portrait shows non-gameplay UI or rotate guidance only
- desktop is playable
- Nostr login works
- score publish works
- leaderboard renders
- curated mod page renders
