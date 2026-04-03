# Data Contracts

This file defines the canonical event and JSON structures for the app.

## 1. Custom Nostr kind block

Use one app-local custom range and keep it in constants.

Initial provisional block:

- `34550` — score event
- `34552` — mod-release event
- `34553` — speedrun submission event
- `34554` — challenge seed event
- `34555` — deathmatch lobby/event placeholder

These are app-local constants and may be renumbered later if needed.
Do not scatter raw integers in the codebase.

## 2. Common event tags

All app events should include:

- `["t", "freedoom-nsite"]`
- `["app", "freedoom-nsite"]`
- `["client", "<client-version>"]`

Where relevant also include:

- `["board", "<board-id>"]`
- `["mode", "<mode>"]`
- `["iwad_sha256", "<hex>"]`
- `["iwad_id", "<canonical-id>"]`
- `["pwad_sha256", "<hex>"]` (repeatable)
- `["map", "<map-id>"]`
- `["engine_id", "<engine-id>"]`
- `["engine_version", "<engine-version>"]`
- `["run_id", "<uuid>"]`

## 3. Score event (v0.1)

### Kind
`34550`

### Semantics
A published gameplay result.
This is a regular score event, not yet a strict speedrun package.

### Content JSON
```json
{
  "app": "freedoom-nsite",
  "version": 1,
  "board_id": "freedoom-phase1::map:E1M1::mode:score::pwad:none",
  "run_id": "1f0950ef-b7d8-4e7d-bf4d-f5d691d67c39",
  "player": {
    "pubkey": "<filled by event pubkey>"
  },
  "game": {
    "iwad_id": "freedoom-phase1",
    "iwad_sha256": "<sha256-or-empty>",
    "pwad_sha256": [],
    "map": "E1M1",
    "episode": "E1"
  },
  "result": {
    "score": 12345,
    "time_ms": 654321,
    "kills": 100,
    "items": 85,
    "secrets": 50,
    "completed": true,
    "death": false
  },
  "engine": {
    "id": "TBD_AFTER_GATE_T",
    "version": "TBD"
  },
  "client": {
    "version": "0.1.0"
  }
}
```

### Validation rules
- `app` must equal `freedoom-nsite`
- `version` must equal `1`
- `board_id` must be reproducible from game + mode fields
- `result.completed` must be true for publishable completion boards
- all numeric result fields must be non-negative integers
- if `pwad_sha256` exists, order matters

## 4. Board identity

The canonical board id format is:

```txt
<iwad-id-or-sha>::map:<map-id>::mode:<mode>::pwad:<stack-hash-or-none>
```

Examples:
- `freedoom-phase1::map:E1M1::mode:score::pwad:none`
- `freedoom-phase2::map:MAP01::mode:score::pwad:7e5b...`
- `sha256:abc123...::map:MAP07::mode:score::pwad:4cd2...`

## 5. Leaderboard derivation rules (v0.1)

### Input
Validated score events of kind `34550`.

### Rank order
Default order for completion boards:

1. higher `score`
2. lower `time_ms`
3. newer event wins exact tie

### Dedupe
Default rule:
- one visible best entry per pubkey per board
- keep the best score per player for that board

## 6. Curated mod catalog format (v0.1)

File: `src/mods/catalog.v1.json`

```json
{
  "version": 1,
  "entries": [
    {
      "id": "sigil-lite-demo",
      "title": "Sigil Lite Demo",
      "author": "Example Author",
      "description": "Example curated PWAD entry.",
      "iwad_compat": ["freedoom-phase1", "doom1"],
      "source_type": "url",
      "source_url": "https://example.invalid/mod.wad",
      "source_sha256": "",
      "screenshots": [],
      "notes": [
        "Desktop recommended",
        "Touch status unknown"
      ]
    }
  ]
}
```

### Catalog rules
- v0.1 catalog is curated and version-controlled
- each entry must declare compatibility
- each entry may point to a remote URL or blob URL
- each entry must never imply rights the app cannot guarantee

## 7. Speedrun submission event (v0.2)

### Kind
`34553`

### Additional semantics beyond score
- stricter category identity
- replay/demo hash
- verification-oriented metadata

### Content JSON
```json
{
  "app": "freedoom-nsite",
  "version": 1,
  "submission_type": "speedrun",
  "board_id": "freedoom-phase1::map:E1M1::mode:speedrun::pwad:none",
  "run_id": "dd4c55b0-bf1d-4f47-b6ad-964757aaf7c4",
  "game": {
    "iwad_id": "freedoom-phase1",
    "iwad_sha256": "<sha256>",
    "pwad_sha256": [],
    "map": "E1M1"
  },
  "category": {
    "id": "any-percent",
    "ruleset": "v1"
  },
  "result": {
    "time_ms": 123456,
    "kills": 88,
    "items": 60,
    "secrets": 0,
    "completed": true,
    "death": false
  },
  "artifacts": {
    "replay_sha256": "<sha256>",
    "replay_url": "https://example.invalid/blob/<sha256>"
  },
  "engine": {
    "id": "TBD_AFTER_GATE_T",
    "version": "TBD"
  }
}
```

## 8. Mod release event (v0.2)

### Kind
`34552`

### Purpose
Permissionless, signed mod publication metadata.

```json
{
  "app": "freedoom-nsite",
  "version": 1,
  "release_id": "my-mod@1.0.0",
  "title": "My Mod",
  "author_name": "Example Author",
  "description": "A custom PWAD release.",
  "compat": {
    "iwad": ["freedoom-phase1", "doom1"],
    "mobile_touch_friendly": false
  },
  "files": [
    {
      "kind": "pwad",
      "name": "my-mod.wad",
      "sha256": "<sha256>",
      "url": "https://example.invalid/blob/<sha256>"
    }
  ],
  "screenshots": [],
  "license": "custom-or-unknown",
  "version_name": "1.0.0"
}
```

## 9. Challenge seed event (v0.3)

### Kind
`34554`

### Purpose
Describe a deterministic challenge shared by all players.

```json
{
  "app": "freedoom-nsite",
  "version": 1,
  "seed_id": "weekly-2026-W15",
  "seed_type": "weekly",
  "seed": "weekly-2026-W15",
  "challenge": {
    "iwad_id": "freedoom-phase1",
    "map_playlist": ["E1M1", "E1M2", "E1M3"],
    "mutators": ["pistol-start", "fast-monsters"]
  },
  "board_mode": "seeded-score"
}
```

## 10. Local browser storage keys

Recommended keys:

- `fdn/settings:v1`
- `fdn/recent-iwads:v1`
- `fdn/recent-pwads:v1`
- `fdn/selected-stack:v1`
- `fdn/login-last-method:v1`

## 11. Security rule for local files

Local imported WAD files:
- may be cached locally only with user consent
- must never be auto-published
- must never be silently uploaded to Blossom
