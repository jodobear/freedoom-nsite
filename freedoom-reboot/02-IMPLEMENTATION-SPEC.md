# Implementation Spec

## Product

A static **Freedoom nsite** that plays well on desktop and mobile and supports Nostr identity and score publishing.

## Branch requirement

Implement v0.1 on a **new reboot branch**.

- Do **not** do the reboot work on `master`.
- Keep `master` as the untouched baseline while the reboot branch is developed.

## v0.1 scope

Must include:

- browser Doom runtime
- Freedoom as default content
- mobile + desktop
- phone landscape gameplay
- tablet landscape gameplay
- existing runtime touch controls kept intact as much as possible
- Nostr login
- publish score
- BYO IWAD
- PWAD support
- curated mod page
- top-10 leaderboards

Must not include yet:

- multiplayer deathmatch
- full mod publishing flow
- speedrun verification pipeline
- seed system
- portrait gameplay

## Runtime requirement

The runtime must be the **wasm-doom runtime used by WAD Commander**.

Bounded research is allowed only for pinning the exact upstream repo and immutable commit or release identifier.

If that cannot be pinned quickly and cleanly, the only fallback is **Dwasm**.

`cloudflare/doom-wasm` is not a valid v0.1 base unless both primary lanes fail for documented reasons.

The chosen runtime must already demonstrate:

- browser execution
- mobile touch controls
- desktop keyboard/gamepad support
- IWAD support
- PWAD support

Do not rebuild touch controls from scratch unless the chosen upstream makes tiny adaptation unavoidable.

## Shell requirement

The TypeScript shell owns:

- routing and page shell
- Nostr login
- score publishing
- leaderboard views
- curated mod page
- upload/load flows for BYO IWAD and PWAD
- deployment config

The shell should not own low-level movement/look control logic.

The shell may:

- embed the runtime
- resize the runtime
- style outer chrome
- add Nostr/login/score UI outside the play area
- pass files and launch options into the runtime

The shell must not:

- replace the runtime's touch controls
- remap core touch gestures
- insert a second joystick layer on top
- translate touch into fake mouse/keyboard input unless the runtime itself requires a tiny compatibility shim

## Nostr requirement

Use **Applesauce** for:

- login/session
- signer integration
- publishing score events
- reading leaderboard events

Keep relay setup simple and explicit.

## Score model

v0.1 score payload should include at minimum:

- player pubkey
- game = `freedoom-doom`
- runtime id
- runtime version
- board key
- mode
- map id
- IWAD hash
- ordered PWAD hash list
- completion time in milliseconds
- kills percent if available
- items percent if available
- secrets percent if available
- difficulty
- started at timestamp
- finished at timestamp
- optional demo hash
- optional client build hash

If exact classic Doom stats are hard to expose on day one, start with the smallest truthful board:
- map complete time
- content hash
- difficulty
- player pubkey

Reject:

- malformed values
- impossible values
- submissions missing required runtime/build/asset hashes

Dedupe rule:

- one best score per `pubkey + board_key`
- fastest `completion_time_ms` wins
- if time is identical, newest valid signed event wins

Anti-cheat posture:

- signed identity, not replay-verified simulation
- signed but honor-system in v0.1
- do not market the board as authoritative esports-grade verification

## Mobile acceptance

Gameplay target:

- iPhone Safari in landscape must be playable
- Android Chrome in landscape must be playable
- tablets in landscape must also be playable
- portrait may be used for loading, menus, login, and file selection only
- portrait gameplay may show a rotate-device screen

Playable means:

- move works
- turn works
- fire works
- use works
- weapon switch works
- no accidental page scroll or zoom during play
- controls do not collide with browser UI, notches, or the home indicator
- a player can finish E1M1 on mobile without fighting the controls more than the game

## BYO IWAD / PWAD rules

- shipped default content: Freedoom
- BYO IWAD: supported
- PWAD: supported
- multiple PWADs are allowed

Load order:

- IWAD
- PWADs in user-selected order
- DeHackEd/BEX patches after the WAD list if the runtime supports them

Persistence:

- remember recent IWAD and PWAD selections in browser storage
- remember PWAD order

Hashing:

- compute a hash for the IWAD used in a run
- compute a hash for every PWAD used in a run
- leaderboard board identity must include the IWAD hash and ordered PWAD hash list

## Curated mods page

v0.1 is a **curated browser**, not a mod scene platform.

Must show:
- title
- compatibility notes
- content hash or source link
- short description
- load instructions

## Technical preferences

- keep the runtime as upstream-friendly as possible
- patch the smallest possible surface
- expose a narrow JS bridge for game events/result extraction
- avoid deep engine forks unless necessary
- do not reintroduce a shell-owned touch overlay architecture

## Definition of done

Done means:
- mobile controls are actually playable
- desktop still works well
- one can log in with Nostr
- one can complete a run/map and publish a score
- one can browse curated mods
- one can load default Freedoom and optional extra content
- gameplay happens on the reboot branch, not on `master`
