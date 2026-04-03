# Reboot Charter

## Objective

Create a **fresh implementation branch** for the Freedoom nsite project so the new build is not polluted by the current desktop-first/mobile-poor implementation, and keep `master` untouched while the reboot work proceeds.

## Why

The current implementation works on desktop but mobile controls are not good enough. The present approach has already consumed time in custom touch adaptation. The new implementation must start from a runtime that already solved browser/mobile controls well enough to be a viable product baseline.

## Required branch behavior

Codex must:

1. create a new branch for the reboot work before making reboot edits
2. treat the current implementation as a reference at most
3. feel free to delete or archive obsolete code
4. avoid incremental migration unless migration is clearly lower risk than replacement
5. not implement the reboot on `master`
6. keep `master` as the untouched baseline during reboot development

## Preferred branch naming

Default to:
- `rebuild/freedoom-mobile-first`

Fallback names if needed:
- `reboot/freedoom-wasm-doom`
- `reboot/freedoom-nsite-v2`

## Clean-room rule

The new branch should behave like a new project inside the old repo:

- old code is not assumed correct
- old adapters are not assumed reusable
- old input code is not assumed worth saving

If a directory blocks clarity, delete it or replace it.

## Initial architecture target

- engine/runtime: **the wasm-doom runtime used by WAD Commander**
- fallback runtime: **Dwasm if the exact upstream repo and commit cannot be pinned quickly and cleanly**
- shell/app: **TypeScript**
- Nostr: **Applesauce**
- deployment: **static nsite**
- content:
  - default: Freedoom
  - optional: BYO IWAD
  - optional: PWAD
- score system:
  - publish signed score events
  - global and map-specific top 10
  - signed but honor-system in v0.1
- mods:
  - curated page first
  - no full mod marketplace in v0.1

## Approval checkpoints

Stop and summarize before each of these:
1. after choosing the exact upstream runtime/fork
2. after deciding what old code, if any, survives
3. before deleting major directories
4. before locking score extraction method

## Definition of success

A reviewer should be able to look at the reboot branch and say:
- this is clearly a new implementation
- this was not done on `master`
- mobile was designed in from the start
- the old failed touch path is gone
- the architecture is simpler and more coherent
