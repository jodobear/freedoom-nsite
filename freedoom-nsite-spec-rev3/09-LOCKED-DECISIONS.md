# Locked Decisions

These decisions are already made and are **not** open for re-decision by the coding agent.

## Locked stack decisions

### 1. Primary Nostr SDK family
Use **Applesauce**.

Allowed package families include:
- `applesauce-core`
- `applesauce-relay`
- `applesauce-react`
- `applesauce-common`

Do not make `nostr-tools` the primary app SDK.

### 2. Frontend runtime direction
Use a **TypeScript web app shell** and keep the game runtime **WASM-first**.

### 3. Deployment
Deploy as an **nsite** using existing deploy tooling.
Preferred deploy tool: `nsyte`.

### 4. Default content
Ship with **Freedoom** as the bundled default IWAD.

### 5. Local file support
Support:
- BYO IWAD
- PWAD loading
- multiple PWADs in order

### 6. Mobile is a requirement
This is not desktop-first. The app must be playable on:
- desktop
- mobile browsers

### 7. Roadmap labels
Use:
- `v0.1`
- `v0.2`
- `v0.3`
- `v0.4`

Do not rename these phases.

### 8. Phase boundaries

#### v0.1
- browser Doom engine
- Freedoom default
- mobile + desktop
- Nostr login
- publish score
- BYO IWAD
- PWAD support
- curated mod page
- top-10 leaderboards

#### v0.2
- signed speedrun submissions
- signed mod-release pipeline
- replay/demo attachment support for verification

#### v0.3
- daily / weekly seed system

#### v0.4
- multiplayer deathmatch alpha

### 9. No `AGENT-BRIEF.md`
Do not create one.

### 10. Mandatory Gate T
The engine/touch decision must be handled by `Gate T`.

### 11. No commercial Doom bundling
Do not ship commercial Doom WADs.

### 12. No hidden backend for v0.1–v0.3
No mandatory custom central backend is allowed for the early phases.
Nostr relays and Blossom servers are part of the ecosystem, not a custom app backend.

### 13. Active Gate T spike lanes
Gate T should be executed as two parallel minimal spikes:
- `cloudflare/doom-wasm`
- `GMH-Code/Dwasm`

Do not carry both engine lanes beyond Gate T unless a human explicitly asks for it.

### 14. Touch-control direction
The default touch direction is:
- external joystick library
- thin TypeScript adapter
- shell-owned action buttons and mobile overlay

Approved library order:
- primary: `NippleJS`
- fallback: `Mana Potion`

Use engine-native touch only if it is already acceptable for shipping.
Do not custom-build joystick math first.

### 15. Gate T tie-breaker
If both active engine spikes pass the minimum rubric, prefer:
- v0.1 simplicity
- cleaner browser/TS integration
- safer mobile/static-site delivery

### 16. Login and score publishing are mandatory v0.1 product capabilities
The app must ship:
- Nostr login
- score publishing

Play may still remain usable without an available signer, but the login/publish flows are not optional product scope.

## Clarification about “signed” features

All Nostr events are signed at the protocol level when published through a signer.

When this spec says **signed speedrun submissions** in v0.2, it means a stricter submission package than a plain score event:

- structured event schema
- replay/demo hash
- stricter board identity
- more validation rules
- more durable ranking semantics
