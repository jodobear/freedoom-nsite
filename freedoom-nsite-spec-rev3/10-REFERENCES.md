# References

These references motivated the current spec and Gate T design.

## nsite / deployment
- `nsyte` — deploy, debug, and serve nsites
  - https://github.com/sandwichfarm/nsyte
- `nsite.run` — nsite ecosystem directory and reference stack
  - https://github.com/sandwichfarm/nsite.run

## Nostr / signing / SDK
- Applesauce repo
  - https://github.com/hzrd149/applesauce
- Applesauce docs
  - https://applesauce.build/
- NIP-07
  - https://github.com/nostr-protocol/nips/blob/master/07.md
- NIP-46
  - https://github.com/nostr-protocol/nips/blob/master/46.md

## Blossom
- Blossom spec
  - https://github.com/hzrd149/blossom

## Game content
- Freedoom home
  - https://freedoom.github.io/
- Freedoom download
  - https://freedoom.github.io/download.html

## Doom engine candidates / references
- `lazarv/wasm-doom`
  - https://github.com/lazarv/wasm-doom
- WAD Commander
  - https://wadcmd.com/
- `cloudflare/doom-wasm`
  - https://github.com/cloudflare/doom-wasm
- `GMH-Code/Dwasm`
  - https://github.com/GMH-Code/Dwasm
- UnoDOOM
  - https://github.com/MartinZikmund/UnoDoom

## Notes on why these references matter

### Applesauce
Chosen as the primary Nostr SDK family because the project wants a deterministic, higher-level TS Nostr stack with React support and durable docs.

### `wasm-doom` / WAD Commander
Most promising candidate for a WASM + browser + touch-friendly Doom path, but must be verified.

### `cloudflare/doom-wasm`
Strong fallback candidate because the integration surface looks easier to reason about and later multiplayer experiments are more plausible.

### Dwasm
Strong alternative for Freedoom/PWAD-heavy browser play and local save semantics.

### UnoDOOM
Useful touch reference, but not the preferred runtime direction.
