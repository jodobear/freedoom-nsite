# doom-wasm Spike Notes

## Goal

Evaluate `cloudflare/doom-wasm` as a v0.1-first candidate with:
- bundled Freedoom boot
- local IWAD loading
- PWAD loading
- desktop controls
- mobile controls through the approved shell-owned touch path
- enough JS-visible state for score publishing

## Known strengths before the spike

- clean browser/Emscripten boot path
- explicit `Module` and `preRun` integration surface
- explicit stdout protocol
- public browser demo already uses a virtual dual-joystick path

## Known risks before the spike

- example docs assume `doom1.wad`
- touch is shell-owned, not engine-native
- Chocolate Doom compatibility may narrow curated mod headroom
- result extraction will likely require engine-specific instrumentation

## Spike checklist

- [ ] bundled Freedoom boots
- [ ] local IWAD load works
- [ ] one PWAD load works
- [ ] multiple PWAD order is proven or disproven
- [ ] desktop keyboard/mouse works
- [ ] NippleJS overlay works on mobile
- [ ] run completion/state can be surfaced to JS
- [ ] short verdict written
