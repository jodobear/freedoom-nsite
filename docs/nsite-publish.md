# Nsite Publish Runbook

## Branches

`master` is the stable published branch. It is kept small and release-focused.

Feature and research work is preserved off `master`:

- `lane/nostr-integration`
- `lane/mobile-touch`
- `research/wasm-doom-wadcmd-import`
- `archive/v0.1-dist`
- `archive/doom-wasm-shell-baseline`
- `wip/mixed-lanes-snapshot`

## Build

```sh
bun install
bun run build:nsite
```

The deploy folder is `dist-nsite/`.

## Verify

```sh
bun test tests/e2e
```

Before publishing, smoke-test `dist-nsite/` in desktop and mobile-landscape viewports. Required checks:

- launch reaches `playing`
- frame debug state reports `engineId: "wasm-doom"`
- no Nostr login UI is present
- no shell-owned mobile controls are present
- no release asset request returns `404`

## Author

The requested nsite author is:

```text
npub16c9a45p5dr6l3jzmrvgdh9m7xy994tatxd6sm7kmxaygkq4lertsfnacfm
```

`nsyte` does not have a separate author flag. The event author is derived from the signing secret passed with `--sec`. Use a secret for that npub, supplied outside git as `NSYTE_SIGNER`.

Accepted signer formats include `nsec`, `nbunksec`, `bunker://`, or 64-character hex.

## Deploy

The release uses a named nsite to avoid replacing the author pubkey's root site:

```sh
nsyte deploy dist-nsite \
  --name freedoom \
  --sec "$NSYTE_SIGNER" \
  --non-interactive \
  --use-fallbacks \
  --fallback index.html
```

## Status

```sh
nsyte status \
  --pubkey npub16c9a45p5dr6l3jzmrvgdh9m7xy994tatxd6sm7kmxaygkq4lertsfnacfm \
  --name freedoom \
  --use-fallbacks \
  --full
```

## Latest Published Site

Published: 2026-05-09

Named site: `freedoom`

Author:

```text
npub16c9a45p5dr6l3jzmrvgdh9m7xy994tatxd6sm7kmxaygkq4lertsfnacfm
```

Gateway URL:

```text
https://5c1zux4p3v4hcj9q4kumfcbo3494lqydx2scp9uax5bwnxu9jrfreedoom.nsite.lol/
```

Manifest event:

```text
94dca37f2459d9eb4c77122207fd26fd47abec17b7089cc72e7418b712faed27
```

Deployment summary:

- Published from `master` after `bun run build:nsite` and `bun test tests/e2e`.
- Manifest contains 18 files, including the fallback `404.html` mapping.
- All 17 blobs were available on at least one Blossom server at deploy time.
- Manifest was successfully published to relays.
