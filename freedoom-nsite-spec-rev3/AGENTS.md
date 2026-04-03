# AGENTS.md

This file contains the operating rules for any coding agent working on this repository.

## Mission

Build a **Doom/Freedoom browser app** that is deployed as an **nsite**, with a **TypeScript shell**, a **WASM-based Doom engine**, Nostr identity/features via **Applesauce**, and a roadmap organized as **v0.1 / v0.2 / v0.3 / v0.4**.

## Hard rules

1. **Start with Gate T**
   - Do not skip the engine/touch research gate.
   - Do not pick an engine casually during implementation.
   - Do not treat the first working port as automatically accepted.

2. **Use Applesauce**
   - Applesauce is the primary Nostr SDK family for this project.
   - Do not make `nostr-tools` the app's primary SDK.
   - Only introduce a non-Applesauce Nostr helper if Applesauce truly lacks a required capability and the limitation is documented.

3. **No `AGENT-BRIEF.md`**
   - Do not create one.
   - Use commit messages, issues, PR notes, and explicit markdown docs for durable state.

4. **Prefer WASM + TS**
   - Prefer a WASM Doom engine with a TypeScript application shell.
   - C#/Uno/.NET Doom ports may be studied as references only.
   - Do not choose a non-WASM primary runtime unless the human explicitly approves it.

5. **Keep the app nsite-compatible**
   - The shipped app must remain a static web app deployable through `nsyte`.
   - Do not introduce a mandatory custom backend for v0.1–v0.3.
   - External relays and Blossom servers are allowed. A bespoke central app server is not.

6. **Respect roadmap boundaries**
   - v0.1: browser Doom engine, Freedoom default, mobile + desktop, Nostr login, publish score, BYO IWAD, PWAD support, curated mod page, top-10 leaderboards
   - v0.2: signed speedrun submissions and signed mod-release pipeline
   - v0.3: daily/weekly seed system
   - v0.4: multiplayer deathmatch alpha
   - Do not quietly pull v0.2+ work into v0.1.

7. **Do not bundle commercial Doom data**
   - Ship with Freedoom only.
   - BYO IWAD support is required for user-supplied data.
   - Never auto-publish or auto-upload user WAD files.

8. **Do not hand-roll nsite protocol publishing**
   - Use existing deploy tooling such as `nsyte`.
   - Do not write custom manifest-publishing code unless explicitly required later.

## Required outputs during implementation

The coding agent must produce:

- a documented Gate T decision
- an engine adapter abstraction
- a stable TS shell
- mobile and desktop input handling
- deterministic Nostr event contracts
- tests covering the accepted lane only

## Required repo hygiene

- Keep docs updated when decisions change
- Do not leave unresolved TODOs in critical flows without documenting them
- Prefer small, reviewable commits
- Add or update tests with behavior changes
- Keep the UI functional without a logged-in user wherever possible

## Required coding style

- TypeScript strict mode
- Zod or equivalent runtime validation for external data
- No giant untyped utility blobs
- Keep browser-only assumptions isolated to browser modules
- Wrap engine-specific code behind an adapter boundary

## Gate T success condition

Gate T is only complete when there is a written decision naming:

- the chosen Doom engine baseline
- the chosen touch/input path
- the reason alternatives were rejected
- the capabilities and limitations of the selected path
- the exact integration contract the TS shell will use
