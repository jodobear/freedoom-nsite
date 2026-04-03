# Master Product Spec

## 1. Product

Build a browser-playable Doom/Freedoom experience that ships as an **nsite** and supports:

- Freedoom as the default game content
- BYO IWAD
- PWAD support
- mobile and desktop play
- Nostr login
- score publishing
- top-10 leaderboards
- curated mods in v0.1
- signed speedruns in v0.2
- daily/weekly seeds in v0.3
- deathmatch alpha in v0.4

## 2. Product shape

This is not just “Doom in a browser”.
It is a **Doom/Freedoom platform with Nostr-native identity and community features** that happens to be distributed as an nsite.

## 3. Goals

### Core goals
- Make the game playable as a static web app
- Make it usable on both desktop and mobile
- Make Nostr login useful but not mandatory for play
- Make scoreboards and mod discovery feel Nostr-native
- Keep architecture simple enough for an agent to ship

### Secondary goals
- Prepare a clean path to a mod scene
- Prepare a clean path to stricter run verification
- Prepare a clean path to multiplayer later

## 4. Non-goals for initial implementation

- full anti-cheat
- authoritative ranked multiplayer
- automatic upload of user WAD files
- custom Nostr protocol work
- custom nsite protocol implementation
- bespoke relay/blossom/gateway infrastructure

## 5. Core definitions

### IWAD
The base game data file required to run the Doom engine.

### PWAD
Patch/add-on WAD content layered on top of an IWAD.

### Freedoom default
The app ships with a Freedoom IWAD as the default playable base content.

### BYO IWAD
A user can load their own legal IWAD locally into the app.

### Curated mod page
A browsable page of approved/recommended mods with metadata and compatibility notes.
In v0.1 this is **curated**, not yet a permissionless user-publishing pipeline.

### Score
A standard gameplay result published by the player to Nostr.

### Signed speedrun submission
A stricter run artifact added in v0.2 that includes validation-oriented metadata and a replay/demo hash.

### Seed
A deterministic challenge identifier used to generate the same challenge configuration for all players.

## 6. Phase plan

## v0.1
Required features:

- browser Doom engine
- Freedoom default
- mobile + desktop
- Nostr login
- publish score
- BYO IWAD
- PWAD support
- curated mod page
- top-10 leaderboards

### v0.1 user stories

#### Guest player
- can open the nsite
- can launch the default Freedoom content
- can play on desktop or mobile
- can load a local IWAD
- can add one or more PWADs
- can browse the curated mod page
- can view leaderboards

#### Logged-in player
- can log in with Nostr
- can publish a score
- can see their identity reflected in leaderboard entries

### v0.1 constraints
- must remain deployable as a static nsite
- must not require a custom backend
- must not require commercial WADs

## v0.2
Adds:

- signed speedrun submissions
- replay/demo attachment hash
- stricter board identity rules
- signed mod-release pipeline
- Blossom-backed release payloads for mods/replays

## v0.3
Adds:

- daily challenge seeds
- weekly challenge seeds
- challenge boards derived from seed identity
- seeded rulesets and challenge playlists

## v0.4
Adds:

- multiplayer deathmatch alpha
- hybrid networking path
- Nostr-based lobby identity and discovery
- live match transport outside the nsite protocol itself

## 7. UX requirements

## Desktop
Required:
- keyboard support
- mouse support
- fullscreen support if the engine supports it
- file picker or drag/drop for IWAD/PWAD
- visible active WAD stack
- obvious start/play flow

## Mobile
Required:
- touch-playable
- no keyboard dependency
- usable weapon/action UI
- clear pause/menu path
- safe-area aware layout
- no hidden essential control

## 8. Login requirements

Login is optional for play and required for publishing Nostr events.

Supported login paths:
- NIP-07
- NIP-46 / Nostr Connect

If neither is available:
- the app remains playable
- publish actions are disabled with a clear explanation

## 9. Leaderboard requirements

v0.1 leaderboard rules:
- show top 10
- support at least a global default board and board-specific views
- derive boards from score events
- sort deterministically
- deduplicate reasonably

Minimum deterministic board identity:
- game id
- board type
- IWAD hash or canonical bundled identifier
- PWAD stack hash
- map/episode
- mode/category

## 10. Mod requirements

### v0.1
Curated mod page only.
Each entry must show:
- title
- author
- description
- IWAD compatibility
- PWAD list / files
- source location
- screenshots if available
- notes for mobile friendliness if known

### v0.2
Permissionless signed mod-release pipeline.

## 11. Storage requirements

Use local browser storage for:
- settings
- cached selected WAD metadata
- optional retained local imports
- game preferences
- engine state if supported by the chosen engine path

Never auto-upload local WADs.

## 12. Gate T rule

There is intentionally **no engine commitment in this spec**.
That decision is made by `02-GATE-T-RESEARCH.md`.

Reason:
The wrong engine choice would silently determine:
- touch strategy
- JS integration model
- save semantics
- event extraction feasibility
- v0.4 multiplayer options

That must be decided explicitly, not accidentally.
