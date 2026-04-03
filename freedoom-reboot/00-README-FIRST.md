# Freedoom Nsite Reboot Packet

Read in this order:

1. `AGENTS.md`
2. `01-REBOOT-CHARTER.md`
3. `02-IMPLEMENTATION-SPEC.md`
4. `03-EXECUTION-PLAN.md`

Then use `04-CODEX-PROMPT.md` as the handoff prompt if needed.

## Purpose

This packet tells Codex to **stop iterating on the current implementation** and start a **clean-room branch** for a new Freedoom nsite implementation.

## Branch safety

- Do the reboot work on a **new reboot branch only**.
- Do **not** implement the reboot on `master`.
- Keep `master` as the untouched baseline while the reboot branch is developed.

## Outcome

Build a new branch and a new implementation based on the **wasm-doom runtime used by WAD Commander**, with `Dwasm` as the only fallback if that upstream cannot be pinned quickly and cleanly. The product is a static nsite shell with Nostr login, score publishing, BYO IWAD, PWAD support, curated mods, and top-10 leaderboards.

## Key rule

The current implementation is **not the source of truth**.  
These docs are the source of truth.
