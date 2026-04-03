# Proven touch controls for a browser DOOM/Freedoom nsite

For a browser-first FPS, the hard part is not “having a joystick”; it’s getting **multi-touch, gesture→mouse/keys, tap-vs-drag disambiguation, input timing, and mobile browser quirks** working together consistently. Your current setup (entity["company","Cloudflare","edge network company"]’s entity["video_game","Doom","1993 fps"] WebAssembly port + a shell-owned entity["organization","NippleJS","virtual joystick library"] twin-stick adapter) matches what many people try first, and the failure mode you describe (desktop OK, mobile unusable) is exactly where mature “control layers” matter most.

The single strongest “stop inventing touch” lead (with inspectable code) is the **js-dos v7 virtual-controls layer** used in entity["organization","DOS.Zone","browser dos games portal"] (and documented as production mobile support). It includes: joystick(s), swipe mouse, a “mouse nipple” for relative motion, pointer-mode switching (left vs right click), multi-layer layouts, and a pointer/touch event binding that explicitly chooses different strategies when pointer lock isn’t viable. citeturn26search17turn27view0turn28view0turn30view0turn34view0turn37view2turn38view0turn40view0turn43view2

## Evidence-backed candidates you can reuse or learn from

### js-dos v7 “virtual controls layer” (production, TS, reusable patterns)
js-dos v7’s mobile support is explicitly designed as a **layer of virtual controls** placed above an emulator/game, translating touches into **keyboard and mouse sequences**. citeturn27view0 The docs enumerate controls that map to keys, switch layers, alter pointer-button semantics (left vs right), and support pointer reset/move behaviours. citeturn27view0

The underlying TypeScript implementation lives in **js-dos/emulators-ui**, described as “Low-level UI on top of emulators… part js-dos 7.xx… Virtual controls (layers)” and licensed GPL-2.0. citeturn30view0 Key implementation details you can directly port or emulate:

- **Dual-joystick multi-touch** via NippleJS with `multitouch: true` and `maxNumberOfNipples: 2`, mapping directional events to key down/up and “tap” actions. citeturn34view0  
- **Mouse-look via “mouse nipple”**: a dynamic joystick that continuously sends relative mouse motion on a ~16ms timer and treats short taps as mouse clicks. citeturn37view2  
- **Mouse-look via swipe**: drag-to-look that computes deltas from previous touch positions and triggers a click only if movement stays under a threshold. citeturn38view0  
- **A pointer/touch event abstraction** that chooses event sets (Pointer Events vs Touch Events vs Mouse Events) and explicitly sets `canLock=false` on touchscreen paths, causing mouse handling to fall back accordingly. citeturn43view2turn40view0  

Why this matters for your Doom nsite: your “mobile unusable” issue is usually caused by some mix of **pointer lock assumptions, missing touch-disambiguation, and inconsistent event capture**. js-dos already solved those at the control-layer boundary (independent of the engine). citeturn43view2turn40view0turn37view2turn38view0

### DOS.Zone as proof-of-use (Doom page explicitly advertises virtual mobile controls)
DOS.Zone’s Doom listing explicitly says it has “virtual mobile controls… play… on mobile.” citeturn26search17 That’s not a direct code source for you, but it is strong evidence that **this exact control-layer approach is field-tested** at scale, and it aligns with the open TS implementation above. citeturn28view0turn30view0

### WAD Commander + wasm-doom (touch exists, but touch code is not clearly available)
entity["organization","Doom Wiki","fandom wiki"] documents entity["organization","WAD Commander","browser doom launcher"] as a browser/mobile launcher using wasm-doom and lists “mobile touch controls” plus gamepad support. citeturn18view0 The same wiki entry for wasm-doom claims “touch and gamepad controller support” plus “custom browser events for integration.” citeturn18view1

However, the public GitHub repo linked for wasm-doom is primarily the engine code (GPL-2.0), and the launcher/touch UI used by WAD Commander is not clearly provided there. citeturn18view1turn19view0 Practically: treat WAD Commander as **behavioural reference**, but not your primary “extract touch code” source unless you locate the launcher code separately.

### Cloudflare doom-wasm (your current engine) is not a touch-control source by itself
The published Cloudflare index page is a standard Emscripten `Module` setup: it preloads `doom1.wad` and `default.cfg`, then calls `callMain(commonArgs)` and loads the generated JS glue (`websockets-doom.js`). citeturn46view0 There is no built-in touch layer here, so if you stay on this engine, **the touch layer must live in TS/JS**, which is exactly what the js-dos layer architecture supports. citeturn47search1turn46view0

Licensing note: Cloudflare’s doom-wasm repo describes it as a Chocolate Doom WebAssembly port and states Chocolate Doom and the port are distributed under the GNU GPL. citeturn47search0

### “Touchscreen-only controls” in Dwasm/Qwasm/Qwasm2 (engine-level scheme, but not a modern dual-stick layer)
The GMH-Code browser ports advertise “Touchscreen-only controls,” and the published control sheets show a pattern of mapping touch to mouse buttons and a small set of actions (e.g., “Left mouse Fire”, “Right mouse Move forward”). citeturn9view0turn50search7turn26search2 This is a workable baseline scheme for mobile (especially for engine menus and basic play), but it is **not evidence of a mature twin-stick / configurable FPS touch layer** comparable to js-dos’s layered approach. citeturn27view0turn37view2turn38view0

## Comparison matrix of engines and touch layers

| Candidate | Touch-ready out of box | Touch approach evidenced | Effort to adopt into your WASM+TS nsite | Fit score (1–10) | Notes |
|---|---:|---|---|---:|---|
| js-dos v7 virtual controls (emulators-ui) + your Doom engine | Yes (as a reusable layer) | Layers that map touch → key/mouse; includes dual-nipple key mapping, swipe mouse, “mouse nipple” relative motion, pointer abstraction that avoids lock on touch. citeturn27view0turn30view0turn34view0turn37view2turn38view0turn40view0turn43view2 | Medium | 9 | Best “do not reinvent”: working TS code + proven in production ecosystem. GPL-2.0 may constrain reuse. citeturn30view0 |
| DOS.Zone-style (js-dos runtime + Doom under DOSBox) | Yes | Doom listing calls out virtual mobile controls. citeturn26search17 | High | 6 | Great controls, but you’re now shipping DOSBox + game bundle patterns rather than a native Doom/Freedoom WASM engine. Still viable if your goal is “games as nsites.” citeturn27view0turn28view0 |
| WAD Commander (wasm-doom launcher) | Yes (claimed) | Doom Wiki: “mobile touch controls.” citeturn18view0 | High | 5 | Touch exists in the product, but touch-source availability is unclear; wasm-doom repo is GPL engine code. citeturn18view1turn19view0 |
| Stay on Cloudflare doom-wasm + craft your own improved touch | No | Engine bootstraps via Emscripten Module; no touch layer shown. citeturn46view0turn47search1 | Medium–High | 7 | You already have this. Success depends on adopting a proven touch architecture (js-dos patterns) rather than ad hoc joystick events. |
| Dwasm (PrBoom+ WASM port) | Yes (basic) | “Touchscreen-only controls” with mouse-button mapped actions. citeturn9view0 | Low (if switching engines is acceptable) | 6 | Quickest engine swap if your priority is “it works on phones today,” but evidence points to a simpler scheme than twin-stick. citeturn9view0 |
| Qwasm / Qwasm2 (Quake / Quake II WASM) | Yes (basic) | “Touchscreen-only controls” advertised. citeturn50search7turn26search2 | Low (for Quake/Quake2 nsites) | 7 | Good for your broader nsite list; not a direct Doom touch-code donor beyond general UX ideas. citeturn49view0turn49view1turn50search7turn26search2 |
| PrinceJS (Prince of Persia reimplementation) | Yes | README documents detailed mobile touch gestures. citeturn51view0turn50search2 | Low | 9 | Excellent “pure static nsite” candidate with touch built in (no WASM needed). citeturn51view0turn50search10 |
| WebXash (Half-Life / HLDM in browser) | Unclear from sources here | Repo: “Play Half-Life 1 and Counter-Strike 1.6 in your browser.” Site lists HLDM option. citeturn50search0turn50search8 | Medium | 7 | Strong engine candidate for Half-Life nsite; touch layer needs verification/augmentation. citeturn50search0turn50search12 |
| Q3JS (Quake III Arena web rebuild) | Not evidenced as static mobile touch | Repo describes a multi-service stack incl. backend; not a static bundle. citeturn50search17 | High | 4 | Likely overkill for “static nsite”; good reference for web packaging but not your touch donor. citeturn50search17 |

## Recommended DOOM touch-control direction

### Primary recommendation
Adopt the **js-dos v7 control-layer architecture** (either by direct reuse if GPL constraints are fine, or by reimplementing the same patterns) and integrate it with your existing Cloudflare doom-wasm build.

This direction is evidence-backed because:
- js-dos explicitly frames mobile controls as a **layer mapping touch → key/mouse sequences**. citeturn27view0  
- emulators-ui contains concrete, working implementations for:
  - dual-stick key emulation via NippleJS, citeturn34view0  
  - relative mouse movement via joystick or swipe, citeturn37view2turn38view0  
  - device-specific pointer/touch event binding with a deliberate “no lock on touch” path. citeturn43view2turn40view0  
- DOS.Zone’s Doom page indicates this family of controls is used to play Doom on mobile at scale. citeturn26search17turn28view0  

### What to copy verbatim vs what to port as behaviour
If your overall project is already GPL-compatible (Cloudflare doom-wasm is GPL-distributed), direct reuse of emulators-ui code may be acceptable depending on how you structure distribution. citeturn47search0turn30view0  
If you want to avoid importing GPL TS, you can still **copy the behavioural design** (event binding strategy, click-vs-drag thresholds, 16ms rel-motion loop) without copying code.

### Step-by-step integration plan
The plan below is deliberately “thin adapter” focused: touch layer stays in TS; engine remains WASM.

**Touch layer tasks (TypeScript)**
1. Build a dedicated controls overlay element (e.g. `#touch-overlay`) above the canvas. The overlay must be the NippleJS “zone” (like `layers.mouseOverlay` in emulators-ui). citeturn34view0turn37view2  
2. Implement a pointer event binding similar to emulators-ui `pointer.ts`:
   - Choose `pointerdown/pointermove/pointerup` when Pointer Events exist.
   - Otherwise fall back to `touchstart/touchmove/touchend` and/or mouse events.
   - Explicitly treat touchscreen paths as “no lock” (mirrors `canLock=false` in the touch branch). citeturn43view2  
3. Implement **movement stick**:
   - Either map directions to WASD key presses (like emulators-ui’s `controls/nipple.ts`). citeturn34view0  
   - Or produce smoother analogue movement by translating vector magnitude into “run” modifier or stepped speed. (This is a design upgrade beyond the directional-only mapping.)  
4. Implement **look/aim stick** using the same proven patterns as emulators-ui:
   - Preferred: “mouse nipple” mode with continuous relative motion dispatch every ~16ms and tap-to-fire if movement is minimal and duration < ~500ms. citeturn37view2  
   - Fallback: swipe-to-look with accumulation threshold to distinguish tap (click) vs drag (look). citeturn38view0  
5. Add on-screen buttons for core Doom verbs: Fire, Use, Strafe, Run, Next/Prev weapon, Menu/Esc. (This matches the “key and pointer button controls” concept from the js-dos layer docs.) citeturn27view0  

**Engine integration tasks (doom-wasm)**
6. Start by mapping touch actions to **synthetic keyboard + mouse events** dispatched to the canvas element, because Cloudflare doom-wasm is already wired through Emscripten’s event handling around `Module.canvas`. citeturn46view0turn47search1  
7. If relative mouse motion is still unreliable on certain mobile browsers, add a small, explicit “input surface” bridging function(s) in the WASM module (conceptually similar to js-dos’s `ci.sendMouseRelativeMotion` and `ci.sendMouseButton`). citeturn37view2turn38view0  
   - The acceptance criterion here is consistent turning/aiming behaviour under touch without requiring pointer lock (mirrors the js-dos decision to fall back when `canLock=false`). citeturn43view2turn40view0  

### Acceptance tests and performance targets
Use this as a tight definition of “mobile controls are usable”:

- **Multi-touch correctness**: move stick and look stick can be operated simultaneously for 60 seconds with no “stuck” movement or phantom taps (js-dos enables multi-touch for dual joysticks; mirror that). citeturn34view0  
- **Tap vs drag**: quick tap on look area triggers fire/click; doing a drag does not spuriously fire (js-dos uses duration < 500ms and/or motion thresholds). citeturn37view2turn38view0  
- **No-scroll / no-zoom interference**: dragging sticks never scrolls the page; pinch-to-zoom does not break the overlay’s pointer tracking (note: your pointer binding should explicitly own the event sequences; js-dos maintains dedicated event lists and prevents cross-event conflicts). citeturn43view2turn40view0  
- **Latency**: input-to-visible response should be within 1–2 frames on a 60Hz device (target < 35ms median). The js-dos mouse-nipple loop runs at ~16ms cadence. citeturn37view2  
- **Fallback behaviour**: if the runtime cannot lock pointer, aim/look still works via swipe or joystick fallback (this is exactly how js-dos chooses between `mouseSwipe` and `mouseLocked`). citeturn40view0turn43view2  

### Mermaid flowchart for implementation
```mermaid
flowchart TD
  A[Add touch overlay div above canvas] --> B[Implement pointer binding: pointer/touch/mouse event sets]
  B --> C[Left stick: NippleJS -> WASD/strafe/run mapping]
  B --> D[Right stick: choose mouse-nipple or swipe mouse]
  D --> E[Emit inputs to doom-wasm: synth key/mouse events to canvas]
  E --> F{Is relative look stable on target phones?}
  F -- yes --> G[Tune sensitivity/deadzone + ship defaults]
  F -- no --> H[Add explicit WASM input surface for relative mouse + buttons]
  H --> G
  G --> I[Acceptance tests: multitouch, tap-vs-drag, latency, no-scroll]
```

## Fallback options for DOOM touch and when to use them

### Fallback option using the DOSBox pathway
If you decide that “the control layer must be 100% solved today, even if the engine changes,” consider running Doom via the js-dos ecosystem (DOSBox), because the “mobile support layer” is explicitly documented and used in production contexts like DOS.Zone. citeturn27view0turn26search17turn28view0turn30view0  
Use this fallback when:
- You prefer a ready-made, configurable mobile control layer over native-engine purity.
- You want to serve many classic DOS games as nsites, not only Doom.

### Fallback option by switching engines to an existing “touchscreen-only controls” port
If your near-term goal is simply “Doom/Freedoom is playable on phones as a static site,” consider basing a variant nsite on Dwasm’s PrBoom+ WASM build, which advertises touchscreen-only controls at the product level. citeturn9view0  
Use this fallback when:
- You can accept a different engine and control scheme (likely simpler than twin-stick).
- You want the fastest path to “works on mobile” without building a full touch layer yourself.

## Broader nsite engine+touch pairings for your game list

### Quake and Quake II
- entity["video_game","Quake","1996 fps"]: **Qwasm** (GMH-Code) is a browser engine port; the public site advertises touchscreen-only controls. citeturn49view0turn50search7  
- entity["video_game","Quake II","1997 fps"]: **Qwasm2** (GMH-Code) is a browser engine port based on Yamagi Quake II; the site advertises touchscreen-only controls. citeturn49view1turn26search2  

These look like strong “static nsite” candidates if your nsite model supports shipping a WASM binary plus asset-loading workflows. citeturn49view0turn49view1

### Quake III Arena
- entity["video_game","Quake III Arena","1999 fps"]: **Q3JS** is explicitly described as a “WebAssembly client, dedicated server, and supporting services all living in one repo,” including a backend. citeturn50search17  
This is **not a clean static-nsite fit** unless you accept bundling services or dramatically scoping to offline/local modes.

### Half-Life Deathmatch
- entity["video_game","Half-Life","1998 fps"] Deathmatch: **WebXash** positions itself as “Half-Life 1 and Counter-Strike 1.6 in your browser,” and the hosted UI lists HLDM as an option. citeturn50search0turn50search8  
- There are also projects packaging web servers for HLDM with Xash3D-FWGS WebAssembly builds. citeturn50search12  
Touch controls are not evidenced in the snippets above; expect to add/port a touch layer (js-dos patterns apply).

### Original Prince of Persia
- entity["video_game","Prince of Persia","1989 platformer"]: **PrinceJS** is a pure HTML5/JavaScript reimplementation. Its README documents mobile touch gestures and “tap/drag areas” in detail. citeturn51view0turn50search2  
This is one of the cleanest “static nsite with good touch” candidates.

## Concrete adapter patterns and “do not reinvent touch” file sources

### The proven files to lift (or mirror) from js-dos/emulators-ui
These are the most load-bearing touch-control implementations (all TypeScript) and the key behaviours they embody:

- `controls/nipple.ts`: dual-stick multi-touch, directional events → key down/up, tap mappings. citeturn34view0  
- `controls/mouse/mouse-nipple.ts`: right-stick mouse look with 16ms relative motion tick + tap-to-click behaviour. citeturn37view2  
- `controls/mouse/mouse-swipe.ts`: swipe-to-look with click disambiguation threshold. citeturn38view0  
- `controls/mouse/mouse-common.ts`: mounts pointer/touch events via a unified interface; selects fallback strategy when `canLock` is false. citeturn40view0  
- `dom/pointer.ts`: device detection, event-name selection, and the “touchscreen path implies no locking” decision. citeturn43view2  

### Raw file URLs to hand to Codex
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/nipple.ts
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-nipple.ts
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-swipe.ts
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-common.ts
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/dom/pointer.ts
```

### Patch plan per borrowed file (thin, deterministic)
- `pointer.ts` (or mirror): keep the event-name lists and the `canLock` logic; integrate with your overlay element, not `window`, so you can stop propagation cleanly. citeturn43view2  
- `mouse-common.ts` (or mirror): mirror the `mount(...)` approach so clicks, moves, and releases are consistently interpreted and routed; keep the strategy selection that falls back when lock isn’t available. citeturn40view0  
- `mouse-nipple.ts` (or mirror): copy the concept of “dx/dy computed from joystick vector” + 16ms tick dispatch + tap-to-click timing. citeturn37view2  
- `mouse-swipe.ts` (or mirror): use the accumulation threshold (`acc`) to classify tap vs drag; this is a key “feels right” detail on mobile. citeturn38view0  
- `nipple.ts` (or mirror): if you keep a key-based movement model, the mapping table strategy and the release-on-end logic are directly applicable. citeturn34view0  

### Thin adapter pseudo-code for your doom-wasm input surface
This shows how to stop “Codex tries to invent touch” by giving it a proven structure: right stick emits relative mouse deltas on a fixed cadence; left stick emits stable key states with deadzones.

```ts
// PSEUDO-CODE (TypeScript) — structure mirrors js-dos mouse-nipple + nipple mapping.
// Key ideas: (1) deadzone, (2) smoothing, (3) stable press/release, (4) 60Hz mouse deltas.

type Key = "W" | "A" | "S" | "D" | "SHIFT" | "CTRL" | "SPACE" | "E" | "ESC";

interface DoomInputSink {
  keyDown(k: Key): void;
  keyUp(k: Key): void;
  mouseButtonDown(btn: 0 | 1): void; // 0=left 1=right
  mouseButtonUp(btn: 0 | 1): void;
  mouseMoveRelative(dx: number, dy: number): void;
}

function createTouchControls(sink: DoomInputSink, overlayEl: HTMLElement) {
  const deadzone = 0.15;          // stick magnitude threshold
  const lookSensitivity = 1.2;    // tune
  const ema = 0.35;               // smoothing factor

  const pressed = new Set<Key>();
  const press = (k: Key) => { if (!pressed.has(k)) { pressed.add(k); sink.keyDown(k); } };
  const release = (k: Key) => { if (pressed.has(k)) { pressed.delete(k); sink.keyUp(k); } };

  // LEFT STICK → WASD (digital or "8-way" mapping).
  function onMoveStick(vecX: number, vecY: number) {
    const mag = Math.hypot(vecX, vecY);
    if (mag < deadzone) { ["W","A","S","D"].forEach(k => release(k as Key)); return; }

    // Normalise
    const x = vecX / mag;
    const y = vecY / mag;

    // Simple 8-way gating:
    if (y < -0.35) press("W"); else release("W");
    if (y >  0.35) press("S"); else release("S");
    if (x < -0.35) press("A"); else release("A");
    if (x >  0.35) press("D"); else release("D");
  }

  // RIGHT STICK → relative mouse deltas (turn/aim)
  let lookDx = 0, lookDy = 0, emaDx = 0, emaDy = 0;
  let lookActive = false;
  let lookStartedAt = 0;
  let lookMoved = false;

  function onLookStart() {
    lookActive = true;
    lookStartedAt = performance.now();
    lookMoved = false;
    lookDx = lookDy = emaDx = emaDy = 0;
  }

  function onLookMove(vecX: number, vecY: number, distancePx: number) {
    lookMoved = lookMoved || distancePx > 8;
    lookDx = vecX * distancePx * lookSensitivity;
    lookDy = -vecY * distancePx * lookSensitivity;
  }

  function onLookEnd() {
    const dt = performance.now() - lookStartedAt;
    // Tap-to-fire: short duration + minimal motion
    if (dt < 500 && !lookMoved) {
      sink.mouseButtonDown(0);
      setTimeout(() => sink.mouseButtonUp(0), 16);
    }
    lookActive = false;
    lookDx = lookDy = 0;
  }

  // Fixed cadence (mirrors the 16ms interval in js-dos mouse-nipple).
  const timer = setInterval(() => {
    // Exponential smoothing:
    emaDx = emaDx + ema * (lookDx - emaDx);
    emaDy = emaDy + ema * (lookDy - emaDy);

    if (lookActive) sink.mouseMoveRelative(emaDx, emaDy);
  }, 16);

  return () => clearInterval(timer);
}
```

This pseudo-structure is directly grounded in the field-tested patterns: the ~16ms interval relative motion loop and tap-to-click behaviour (mouse-nipple), plus deadzone and stable press/release semantics (nipple mapping). citeturn37view2turn34view0

### Timeline estimate and risk mitigation
- **Prototype phase (2–4 days)**: implement overlay + pointer binding + left stick + right stick swipe; wire to doom-wasm via synthetic key/mouse events; tune thresholds. (Risk: relative mouse deltas may be inconsistent; mitigation: add explicit WASM input surface mirroring `sendMouseRelativeMotion` / `sendMouseButton` as in js-dos CI usage.) citeturn37view2turn38view0turn46view0  
- **Hardening phase (3–7 days)**: multi-device testing, prevent stuck inputs, add layout presets, add a settings panel for sensitivity/deadzone and “swap sticks” accessibility. (Risk: mobile event model differences; mitigation: keep pointer.ts-style event lists and avoid relying on lock on touch, matching js-dos’s approach.) citeturn43view2turn40view0  

Do you approve this DOOM touch-control direction, or do you want me to prototype one of these integrations first?