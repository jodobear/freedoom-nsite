# Build Plan

This plan assumes a clean repo start.

## 0. Repo bootstrap

Create a single web app repo first.
Do not start with a complex monorepo unless the human asks for it.

Recommended starting layout:

```txt
/
  AGENTS.md
  package.json
  pnpm-lock.yaml
  vite.config.ts
  tsconfig.json
  src/
  public/
  docs/
```

## 1. Immediate first lane — Gate T

Before any feature implementation, do this:

1. bootstrap the minimal TS shell used by both spikes
2. create placeholder `EngineAdapter`
3. create Gate T docs folder
4. build the `cloudflare/doom-wasm` spike
5. build the `Dwasm` spike
6. use the approved `NippleJS` touch baseline in both spikes
7. compare both spikes against the shared rubric
8. choose one engine and stop the losing lane
9. write `docs/gate-t/FINAL-DECISION.md`

No v0.1 work is considered complete before this.

## 2. v0.1 build sequence

### Step 1 — Shell app
- Vite + React + TS
- app routes
- home screen
- play screen
- settings screen
- leaderboard screen
- mods screen

### Step 2 — Engine adapter
- implement selected adapter
- mount/unmount lifecycle
- load bundled Freedoom
- load BYO IWAD
- load PWAD stack
- expose snapshot/log hooks

### Step 3 — WAD manager
- file picker flows
- drag/drop on desktop
- recent local files metadata
- active stack UI
- stack hashing for board identity

### Step 4 — Mobile input
- implement the approved TS overlay path first
- use `NippleJS` as the joystick baseline
- use `Mana Potion` only if `NippleJS` proves unsuitable
- expose engine-native touch only if it is already good enough to ship
- ensure menu, map, fire, use, weapon switching all work

### Step 5 — Nostr integration with Applesauce
- relay setup
- login state
- NIP-07 path
- NIP-46 path
- publish helper
- query helper
- validation layer

### Step 6 — Score publishing
- detect publishable run state
- build score payload
- sign/publish event
- show success/error UI

### Step 7 — Leaderboards
- board builder
- event query
- dedupe
- rank
- top 10
- leaderboard UI

### Step 8 — Curated mod page
- static catalog
- compatibility notes
- load selected mod(s) into stack
- launch flow from mod page

### Step 9 — nsite deployment
- static build
- `nsyte` config if needed
- local nsite testing
- deployment notes

### Step 10 — QA and docs
- acceptance tests
- known issues list
- deployment instructions
- engine-specific caveats

## 3. v0.2 build sequence

### Step 1
Split speedrun submissions from generic scores.

### Step 2
Add replay/demo artifact support and hashing.

### Step 3
Add signed mod-release events and optional Blossom-backed release files.

### Step 4
Add verification-oriented board rules.

## 4. v0.3 build sequence

### Step 1
Create challenge seed contract and seed board identity.

### Step 2
Implement daily and weekly challenge views.

### Step 3
Allow scoreboards scoped to seeds.

## 5. v0.4 build sequence

Out of active lane.
Document only until separately approved.

## 6. Suggested implementation checklist

- [ ] bootstrap TS shell
- [ ] add strict typing and validation
- [ ] complete Gate T
- [ ] build `doom-wasm` spike
- [ ] build `Dwasm` spike
- [ ] compare spike results
- [ ] choose engine
- [ ] choose touch path
- [ ] integrate bundled Freedoom
- [ ] implement BYO IWAD
- [ ] implement PWAD stack
- [ ] implement mobile play
- [ ] implement Nostr login
- [ ] implement score publishing
- [ ] implement top-10 leaderboards
- [ ] implement curated mod page
- [ ] deploy as nsite
- [ ] pass acceptance tests

## 7. Explicit anti-drift notes

Do not:
- carry two engine lanes beyond Gate T
- build custom relay infra
- build custom Blossom infra
- custom-build joystick math before trying the approved libraries
- chase multiplayer before v0.1 is done
- generalize the app into a full game launcher platform too early
- introduce complex auth/session servers
