# Dwasm Spike Notes

## Goal

Evaluate `GMH-Code/Dwasm` as the more content-capable fallback candidate with:
- bundled Freedoom boot
- local IWAD loading
- PWAD loading
- desktop controls
- mobile controls through the approved shell-owned touch path
- enough JS-visible state for score publishing

## Known strengths before the spike

- explicit Freedoom compatibility
- explicit PWAD and multi-WAD handling
- save support
- good browser deployment story
- broader compatibility lane than Chocolate Doom

## Known risks before the spike

- touch path is less clearly documented
- browser integration hooks are less explicit
- result extraction path is less clearly documented
- WebGL path is work-in-progress

## Spike checklist

- [ ] bundled Freedoom boots
- [ ] local IWAD load works
- [ ] one PWAD load works
- [ ] multiple PWAD order is proven or disproven
- [ ] desktop keyboard/mouse works
- [ ] NippleJS overlay works on mobile
- [ ] run completion/state can be surfaced to JS
- [ ] short verdict written
