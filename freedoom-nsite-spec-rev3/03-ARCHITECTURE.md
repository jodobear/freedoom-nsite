# Architecture

## 1. Top-level architecture

The system has four layers:

1. **Static nsite app**
2. **Nostr relay layer**
3. **Blossom blob layer**
4. **Optional future real-time layer for v0.4**

## 2. v0.1–v0.3 architecture

### Static app
A Vite + React + TypeScript web app that loads a chosen Doom WASM engine through an adapter.

### Nostr
Used for:
- login
- publishing score events
- reading score events
- later: speedrun submissions
- later: signed mod-release events
- later: seed announcements

### Blossom
Used later for:
- replay/demo blobs
- signed mod-release payloads
- screenshots
- optionally hosted curated mod assets

Hashtree is not part of the v0.1 runtime or app delivery path.

### nsite deployment
Use `nsyte` for deployment.
Do not implement nsite protocol publishing yourself.

## 3. App modules

Recommended source layout:

```txt
src/
  app/
    App.tsx
    routes/
    layout/
  engine/
    adapter.ts
    selected/
    capabilities.ts
    types.ts
  touch/
    overlay/
    gestures/
    mappings/
  wad/
    local-import.ts
    catalog.ts
    hashing.ts
    stack.ts
  nostr/
    client.ts
    login.ts
    publish.ts
    queries.ts
    kinds.ts
    tags.ts
    validation.ts
  leaderboard/
    boards.ts
    ranking.ts
    dedupe.ts
    view-model.ts
  mods/
    curated-catalog.ts
    compatibility.ts
    views/
  storage/
    indexeddb.ts
    settings.ts
    recent-files.ts
  utils/
    hash.ts
    bytes.ts
    zod.ts
```

## 4. Technology choices

### Frontend shell
- React
- TypeScript
- Vite

### Nostr
- Applesauce package family
- NIP-07 for browser extension signing where available
- NIP-46 / Nostr Connect as the mobile-friendly remote signer path

### Validation
- Zod

### Local storage
- IndexedDB

### Deployment
- `nsyte`

## 5. Applesauce usage model

Use Applesauce as the primary Nostr layer.

Recommended conceptual roles:

- `applesauce-core`
  - event store
  - helpers
  - event factory
- `applesauce-relay`
  - relay pool
  - subscriptions
- `applesauce-react`
  - hooks/providers for React integration
- `applesauce-common`
  - shared blueprints/helpers where useful

Do not design a parallel bespoke Nostr stack unless required.

## 6. Engine integration model

The TS shell must not talk to engine internals directly everywhere.
Instead use a single adapter boundary.

## Required adapter interface

```ts
export type EngineCapabilities = {
  nativeTouch: boolean;
  externalTouchOverlay: boolean;
  byoiwad: boolean;
  pwad: boolean;
  multiPwad: boolean;
  saves: boolean;
  jsEvents: boolean;
  gamepad: boolean;
  multiplayerHints: boolean;
};

export type WadSource =
  | { kind: "bundled"; id: string; url: string; sha256?: string }
  | { kind: "file"; file: File; sha256?: string }
  | { kind: "blob-url"; url: string; sha256?: string };

export type RunSnapshot = {
  inGame: boolean;
  paused: boolean;
  mapId?: string;
  episode?: string;
  timeMs?: number;
  score?: number;
  kills?: number;
  items?: number;
  secrets?: number;
  completed?: boolean;
  death?: boolean;
};

export interface EngineAdapter {
  getCapabilities(): EngineCapabilities;
  mount(el: HTMLElement): Promise<void>;
  unmount(): Promise<void>;
  loadIwad(iwad: WadSource): Promise<void>;
  loadPwads(pwads: WadSource[]): Promise<void>;
  start(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  reset(): Promise<void>;
  applyTouchInput?(input: unknown): void;
  applyKeyInput?(input: unknown): void;
  onSnapshot?(cb: (snapshot: RunSnapshot) => void): () => void;
  onLog?(cb: (line: string) => void): () => void;
}
```

## 7. Touch architecture

The approved default for v0.1 is a **shell-owned touch overlay**.

### Default shipped path
Use an external joystick library and a thin TypeScript adapter.

Approved baseline:
- `NippleJS` for joystick tracking
- shell-owned action buttons
- shell-owned safe-area layout
- shell-owned HUD hit zones

Fallback library:
- `Mana Potion`

### Native touch exception
If the chosen engine ships touch controls that are already acceptable for shipping, the shell may expose them.

Do this only if native touch:
- works on the target mobile browsers
- does not fight the shell overlay
- covers menu, map, fire, use/open, pause, and weapon switching cleanly

The shell should still own:
- action buttons
- mobile layout
- safe-area handling
- touch settings

Do not custom-build joystick math for v0.1 unless both approved libraries fail in practice.

## 8. WAD architecture

### Bundled default
Bundled Freedoom is treated as a known source with known metadata.

### Local imports
User-supplied IWAD/PWAD files must remain local by default.

### Stack model
The active runtime content stack is:

- exactly one active IWAD
- zero or more PWADs
- deterministic order for PWAD application

The UI must always show the active stack.

## 9. Leaderboard architecture

Leaderboards are **client-derived** from Nostr score events.

There is no server-side leaderboard service in v0.1.

The ranking module must:
- fetch score events
- validate structure
- build board identity
- dedupe
- sort
- cut to top 10

## 10. Curated mod page architecture

In v0.1 the mod page is driven by a **curated static catalog** stored in the app repo.

Do not make v0.1 depend on user publishing.

Recommended file:
`src/mods/catalog.v1.json`

Each entry should point to:
- a Blossom URL, or
- another legal/public URL

If a curated entry is remote, the UI must still tell the user what it is and what it is compatible with before launch.

## 11. v0.2 extension points

v0.2 will add:
- replay/demo attachment hashes
- signed mod-release events
- optional Blossom-backed release manifests

Therefore:
- keep score logic separate from speedrun logic
- keep curated catalog separate from signed mod-release discovery
- keep local file storage separate from published artifact storage
- keep the v0.1 runtime loader independent from any future Hashtree adoption

## 12. v0.4 placeholder

v0.4 is a hybrid feature.
Do not architect v0.1 around deathmatch.

Expected shape later:
- static nsite client remains unchanged
- Nostr handles identity + lobby announcements
- live match traffic uses a non-nsite real-time channel
