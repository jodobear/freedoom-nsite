# Touch-control source file retrieval report for lemon-web, js-dos, emulators-ui, Dwasm, Qwasm, Qwasm2

The only clearly reusable, production-grade *web touch-control* code (TypeScript/JS) found in your target list is in **js-dos/emulators-ui**, which implements multi-touch virtual joysticks and mouse-look layers via **NippleJS** plus a clean pointer/touch/mouse abstraction. citeturn52view0turn54view0turn54view1turn54view3  
By contrast, **Dwasm/Qwasm/Qwasm2** are primarily SDL/Emscripten ports where “touch support” is mostly indirect (browser/SDL mapping to mouse), and the most substantial “controls” code is *gamepad/controller* handling in C, typically under GPL. citeturn18view1turn41view0turn33view0turn41view3

## Scope and what was actually found

This report focuses on exact file paths + raw URLs for touch or control layers that you can realistically reuse/port into a WASM+TypeScript static nsite. Where a project does not expose a public repo for its touch layer (or only has engine-side SDL input), I explicitly call that out.

## Project findings with exact source files

### Lemon Web Games

#### Canonical links
```text
https://www.lemon-web.net/applications/development-diary
https://www.lemon-web.net/applications/lemon-web-games
```
citeturn25view0turn26view0

#### Touch/control source files (raw URLs)
No public source repository was found for Lemon Web’s own site wrapper / touch-layer code in the material accessible here. What *is* evidenced is that Lemon Web’s “emulator-based games platform” was upgraded to **EmulatorJS 4.2.3**, implying their touch controls come from that upstream emulator front-end rather than a bespoke open-source Lemon Web touch library. citeturn25view0

Because Lemon Web’s wrapper code isn’t published as a repo, there are **no canonical “raw file URLs”** I can responsibly provide for “lemon-web touch modules” that you can reuse under known licensing terms.

#### Licence / copy-permission note
Lemon Web’s site code and custom glue (if any) is not presented as open source in the pages reviewed. Without an explicit licence grant, you should treat it as **not copy-permitted**.

#### Minimal patch plan
*Effort: High (effectively “rebuild from scratch” if you want their UX), or “use the upstream emulator project they use” if your aim is only touch controls.*  
If you want “proven touch controls” from the Lemon Web ecosystem, the pragmatic route is: identify which upstream emulator front-end they embed (they mention EmulatorJS) and take touch patterns from that upstream project under its licence—rather than copying Lemon Web’s deployment.

#### Download checklist
*Not applicable* (no public repo / raw file set for Lemon Web’s wrapper code was identified in the sources reviewed). citeturn25view0turn26view0

### js-dos

#### Canonical links
```text
https://github.com/caiiiycuk/js-dos
```
citeturn50view1

#### Touch/control modules
The js-dos v8 README explicitly states **mobile support is WIP in v8** and **production in v7**, which is a strong signal that the mature touch layer you want is the v7-era stack (i.e., *emulators-ui*). citeturn50view1  
js-dos itself is the platform API; its “touch controls” are not the clean standalone files you want unless you pull in the UI layer.

#### Licence / copy-permission note
This report did not retrieve js-dos’s `LICENSE` file content directly, so I am not going to guess. You should treat js-dos licensing as **“verify in-repo before copying”**.

#### Minimal patch plan
*Effort: Medium → High* if you attempt to lift UI/touch code from js-dos v8 directly (because v8 mobile is WIP). citeturn50view1  
*Effort: Low → Medium* if you instead adopt/port the *emulators-ui* touch modules (next section), because they’re already structured as independent UI controls. citeturn52view0turn54view0turn54view3

#### Download checklist
```bash
git clone https://github.com/caiiiycuk/js-dos.git
# then inspect LICENSE, and scan for mobile/touch entrypoints in src/
```
citeturn50view1

### js-dos/emulators-ui

This is the most actionable trove of proven mobile web controls in your list: it combines **NippleJS** virtual sticks, **mouse-look emulation**, and a **pointer abstraction** that normalises pointer/touch/mouse event names.

#### Canonical links
```text
https://github.com/js-dos/emulators-ui
```
citeturn52view0turn51search15

#### Exact raw file URLs for touch/control modules

Core touch joystick (multi-touch, key mapping):
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/nipple.ts
```
citeturn53view0turn54view0

Mouse-look via nipple (“mouse nipple”):
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-nipple.ts
```
citeturn53view1turn54view1

Mouse-look via swipe (“swipe look”, tap-to-click heuristic):
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-swipe.ts
```
citeturn53view1turn54view2

Pointer/touch/mouse abstraction + normalised event lists:
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/dom/pointer.ts
```
citeturn53view2turn54view3

Mouse helper used by swipe module (mount/binding helper; required dependency of mouse-swipe.ts):
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-common.ts
```
citeturn53view1

Package manifest showing dependencies (incl. NippleJS) + licence field:
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/package.json
```
citeturn54view4

Emulators UI entrypoint (shows how controls are wired into the UI facade; useful map of modules):
```text
https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/emulators-ui.ts
```
citeturn51search10

#### Brief technical notes per file

**`src/dom/pointer.ts`**  
What it does: Detects runtime capability (mobile UA + feature tests) and returns a bundle of event names to listen to: `starters`, `changers`, `enders`, `leavers`, plus `prevents` to suppress default touch actions when pointer events are used. It also computes an engine-friendly `PointerState` via `getPointerState(e, el)`. citeturn54view3  
Key exports/functions:
- `pointer = initBind()` (result object includes `starters/changers/enders/prevents/leavers`, plus `canLock`) citeturn54view3  
- `getPointerState(e, el)` returns `{x,y,mX,mY,button?}` with:
  - touch: uses `targetTouches[0].clientX/clientY` and sets `mX/mY=0`
  - pointer: uses `offsetX/offsetY` and `movementX/movementY`
  - mouse: uses `offsetX/offsetY` and `movementX/movementY`, plus a normalised `button` mapping citeturn54view3  
Event types used: Touch Events (`touchstart/move/end/cancel`), Pointer Events (`pointerdown/move/up/cancel`), legacy MSPointer, Mouse Events. citeturn54view3

**`src/controls/nipple.ts`**  
What it does: Implements a **two-stick multitouch virtual joystick** using `nipplejs.create({ zone, multitouch: true, maxNumberOfNipples: 2 })`, then maps joystick direction events and taps into keyboard events. citeturn54view0  
Key exports/functions:
- `export type Event = "dir:up" | ... | "end:release" | "tap"` citeturn54view0  
- `export interface EventMapping { joystickId: 0|1, event, mapTo: number }` citeturn54view0  
- `export function nipple(layers, ci, mapping)` wires mappings into `manager.on(...)`, and uses:
  - `layers.fireKeyDown(keyCode)` / `layers.fireKeyUp(keyCode)` for press/release
  - tap detection using `startTimes`, `usedTimes`, a `delay < 500` check, and `layers.fireKeyPress(...)` citeturn54view0  
External libs: NippleJS (`const nipplejs = require("nipplejs")`). citeturn54view0turn54view4  
Event types used: NippleJS events (`start`, `end`, `dir:*`, `plain:*`). citeturn54view0

**`src/controls/mouse/mouse-nipple.ts`**  
What it does: Emulates relative mouse-look on mobile using a **dynamic nipple** (`mode: "dynamic"`) and streams relative deltas to the emulator at ~60Hz via `setInterval(..., 16)`. It also implements a **tap-to-click** heuristic using pointer starters/enders. citeturn54view1turn54view3  
Key exports/functions:
- `export function mouseNipple(sensitivity, layers, ci)` citeturn54view1  
- Subscribes to `pointer.starters` / `pointer.enders` with `{capture:true}` to record press duration; if `< 500ms`, sends a click: `ci.sendMouseButton(button, true)` then releases ~16ms later. citeturn54view1turn54view3  
- Uses `nipple.on("move", (evt,data)=>{ dx = x * distance * sensitivity; dy = -y * distance * sensitivity; })` and in the interval calls `(ci as any).sendMouseRelativeMotion(dx, dy)`. citeturn54view1  
External libs: NippleJS. citeturn54view1turn54view4  
Event types used: pointer/touch/mouse (via `pointer.ts`), plus NippleJS joystick events. citeturn54view1turn54view3

**`src/controls/mouse/mouse-swipe.ts`**  
What it does: Swipe-based mouse-look: tracks movement accumulation (`acc`) and uses a **tap-vs-drag** threshold to decide whether to emit a click on release. It emits relative mouse motion scaled by sensitivity while dragging. citeturn54view2  
Key exports/functions:
- `export function mouseSwipe(sensitivity, layers, ci)` citeturn54view2  
- On move: `acc += abs(mX)+abs(mY)`; `(ci as any).sendMouseRelativeMotion(mX * sensitivity * 2, mY * sensitivity * 2)` citeturn54view2  
- On mouse up: if `delay < 500` and `acc < 50`, send mouse click with a slightly longer release delay (~60ms). citeturn54view2  
External libs: none directly; depends on `mount` from `mouse-common.ts`. citeturn54view2turn53view1  
Event types used: depends on `mount(...)` implementation, but the module is explicitly designed to work with touch/mouse driven deltas and “tap” semantics. citeturn54view2turn53view1

#### Licence and copy/port implications
`emulators-ui` is explicitly **GPL-2.0** in `package.json`, and the repo page also labels it “GPL-2.0 license.” citeturn52view0turn54view4  
Copying these files verbatim into your TS shell generally means your combined distributed work must comply with GPL-2.0 terms (source availability, licence notices, etc.). If you want to avoid GPL coupling in your shell, treat these as reference and **re-implement the ideas** rather than copying code.

#### Minimal patch plan to adopt into your Cloudflare doom-wasm TS shell
*Effort: Medium (copy-then-adapt) or Low (re-implement using same structure), depending on your licence constraints.*

- **Step 1 (dependency parity):** add `nipplejs` as a dependency (matches their usage) and ensure it bundles in your static site build. citeturn54view4turn54view0  
- **Step 2 (port the abstraction):** port `pointer.ts` conceptually: expose `starters/changers/enders/prevents` and a `getPointerState`. This removes a lot of mobile edge cases up front. citeturn54view3  
- **Step 3 (left stick):** port `nipple.ts` behaviour:
  - two nipples (`multitouch: true`, `maxNumberOfNipples: 2`) citeturn54view0  
  - map `dir:*` / `plain:*` events to movement keys  
  - “tap <500ms” to simulate “use” / “fire” etc, and “end:release” to release keys citeturn54view0  
- **Step 4 (look + fire):** choose either:
  - `mouse-nipple.ts` style: joystick controls `dx/dy` and a 16ms interval sends relative motion, tap = click citeturn54view1  
  - or `mouse-swipe.ts` style: drag anywhere to look and tap = click based on movement accumulation thresholds citeturn54view2  
- **Step 5 (doom-wasm integration):** replace `layers.fireKeyDown/Up/Press` and `ci.sendMouseRelativeMotion/sendMouseButton` with your doom-wasm input surface (synthetic DOM `KeyboardEvent`/`MouseEvent`, or direct wasm exports if you have them).

#### Raw download checklist
```bash
git clone https://github.com/js-dos/emulators-ui.git

# If you prefer raw fetching for just the control modules:
curl -L -o nipple.ts https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/nipple.ts
curl -L -o pointer.ts https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/dom/pointer.ts
curl -L -o mouse-nipple.ts https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-nipple.ts
curl -L -o mouse-swipe.ts https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-swipe.ts
curl -L -o mouse-common.ts https://raw.githubusercontent.com/js-dos/emulators-ui/main/src/controls/mouse/mouse-common.ts
```
citeturn54view0turn54view1turn54view2turn54view3turn53view1

### Dwasm

#### Canonical links
```text
https://github.com/GMH-Code/Dwasm
https://dwasm.m-h.org.uk/
```
citeturn1view0turn10view0

#### Exact raw file URLs for control-related code
Joystick/gamepad polling (SDL joystick → engine event queue):
```text
https://raw.githubusercontent.com/GMH-Code/Dwasm/refs/heads/main/src/SDL/i_joy.c
```
citeturn41view0turn18view1

Default config (enables joystick, not a touch layer but relevant to “controls defaults”):
```text
https://raw.githubusercontent.com/GMH-Code/Dwasm/refs/heads/main/wasm/fs/defaults/prboomX.cfg
```
citeturn41view2

WASM IO (not touch controls, but shows how the engine calls out to JS to capture mouse, resize, IDBFS sync):
```text
https://raw.githubusercontent.com/GMH-Code/Dwasm/refs/heads/main/src/WASM/wasm_io.c
```
citeturn41view1turn21view0

Emscripten shell template (not touch; minimal HTML scaffold):
```text
https://raw.githubusercontent.com/GMH-Code/Dwasm/refs/heads/main/wasm/shell.html
```
citeturn42view0

#### Technical notes
- `i_joy.c` uses SDL’s joystick APIs (`SDL_JoystickGetButton`, `SDL_JoystickGetAxis`) and posts an internal `ev_joystick` event. This is “gamepad plumbing” rather than a web touch overlay. citeturn18view1turn41view0  
- No dedicated web touch UI module (virtual sticks / swipe look) is present in the committed web scaffold (`shell.html` is essentially a loader placeholder). citeturn42view0  
- `wasm_io.c` shows Emscripten `EM_ASM` bridges like `Module.captureMouse()` but does not implement touch semantics. citeturn21view0turn41view1  

#### Licence / copy-permission note
`i_joy.c`’s header explicitly states GNU GPL terms (“either version 2 of the License, or (at your option) any later version”). citeturn18view1turn41view0  
So direct copying would have GPL implications.

#### Minimal patch plan
*Effort: High (not the right source for a TS touch layer).*  
Dwasm can inform you about **engine-side “control defaults”** and SDL joystick deadzone style, but it does not hand you a reusable TypeScript touch overlay.

### Qwasm

#### Canonical links
```text
https://github.com/GMH-Code/Qwasm
```
citeturn49view2

#### Exact raw file URLs for control-related web build scaffolding
Emscripten build file (shows SDL2 + shell + idbfs wiring):
```text
https://raw.githubusercontent.com/GMH-Code/Qwasm/refs/heads/master/WinQuake/Makefile.emscripten
```
citeturn49view1turn47view0

Emscripten shell template:
```text
https://raw.githubusercontent.com/GMH-Code/Qwasm/refs/heads/master/WinQuake/shell.html
```
citeturn49view0turn48view0

#### Technical notes
- The Makefile shows `-sUSE_SDL=2` and `--shell-file shell.html -lidbfs.js`, which is useful if you want to reproduce their static-site build and persistence, but it is **not a touch control library**. citeturn49view1turn47view0  
- The same template placeholder pattern appears in `shell.html` (loader placeholder rather than rich UI). citeturn49view0  

#### Licence / copy-permission note
This report does not include the content of Qwasm’s licence file(s) directly; however, Quake engine source ports typically involve GPL’d engine code, and the repo contains its own licence warnings about distributing game data. citeturn49view2  
Treat it as “GPL likely, confirm in-repo before copying”.

#### Minimal patch plan
*Effort: Medium* if your goal is “reproduce their Emscripten static build approach”.  
*Effort: High* if your goal is “lift a TS touch overlay”, because there isn’t one here.

### Qwasm2

#### Canonical links
```text
https://github.com/GMH-Code/Qwasm2
```
citeturn23view1turn13view1

#### Exact raw file URLs for control modules
SDL input backend containing substantial controller support (gamepad, haptic, gyro, deadzones, flick stick):
```text
https://raw.githubusercontent.com/GMH-Code/Qwasm2/refs/heads/main/src/client/input/sdl.c
```
citeturn41view3turn33view0

Generic input header:
```text
https://raw.githubusercontent.com/GMH-Code/Qwasm2/refs/heads/main/src/client/input/header/input.h
```
citeturn46view0

Emscripten shell template placeholder:
```text
https://raw.githubusercontent.com/GMH-Code/Qwasm2/refs/heads/main/wasm/shell.html
```
citeturn44view0

#### Technical notes
- `src/client/input/sdl.c` is a full-featured controller stack using SDL2: it defines joystick deadzone/expo cvars, uses `SDL_GameController`, and includes haptics and gyro support (including SDL controller sensors when available). citeturn33view0turn41view3  
- This is **excellent reference** for how to structure deadzones, flick stick, and gyro support—but it is C/SDL, not a browser touch overlay module you can just drop into TS. citeturn41view3turn33view2  
- `shell.html` is again a loader placeholder. citeturn44view0  

#### Licence / copy-permission note
`sdl.c` and `input.h` headers explicitly state GPL terms (“GNU General Public License… either version 2… or later”). citeturn41view3turn46view0

#### Minimal patch plan
*Effort: High* for direct reuse in TS (wrong language + SDL coupling).  
*Effort: Medium* for “copy the ideas”:
- replicate their deadzone/expo maths and flick stick state machine in TS,
- but implement input sampling using web APIs (Pointer Events, Gamepad API, DeviceMotion if you later add gyro on mobile).

## Comparison table: adoptability for your doom-wasm TS shell

| Project | Raw touch/control files found | Licence clarity | Copy-permitted into your TS shell? | Effort to adopt | Notes |
|---|---:|---|---|---|---|
| Lemon Web Games | No public touch modules identified | Unclear for Lemon Web wrapper; they publicly mention EmulatorJS upgrade | **No** (treat as proprietary unless proven otherwise) | High | Evidence of **EmulatorJS 4.2.3** usage, but no published source bundle for their wrapper. citeturn25view0turn26view0 |
| js-dos (v8) | Repo found, but touch layer not isolated here | Not verified in this report | Unknown (verify) | Med→High | README: “Mobile support (v8 WIP, v7 production)” → suggests using v7 stack/touch modules instead. citeturn50view1 |
| js-dos/emulators-ui | **Yes** (TS virtual joysticks + swipe + pointer abstraction) | **GPL-2.0** explicit | **Yes if you accept GPL obligations**, otherwise reimplement | Low→Med | Best drop-in reference: NippleJS-based multitouch + mouse-look + event abstraction. citeturn54view0turn54view1turn54view3turn54view4 |
| Dwasm | Mostly engine-side SDL joystick + configs | GPL header present | Only with GPL compliance | High | No TS touch overlay; useful only for SDL joystick polling and defaults reference. citeturn41view0turn41view2 |
| Qwasm | Emscripten build scaffolding | Not confirmed here | Unknown | Med | Good for build scaffolding patterns (`SDL2`, `idbfs`, `shell.html`) not touch. citeturn49view1turn49view0 |
| Qwasm2 | Strong C/SDL controller backend | GPL headers present | Only with GPL compliance | High | Great reference for deadzones/gyro/flick stick—*not* a TS touch overlay. citeturn41view3turn46view0 |

## Integration checklist for Codex: importing emulators-ui touch patterns into your doom-wasm nsite

If your priority is “stop inventing touch controls”, the shortest technical path is to replicate the *emulators-ui* architecture in your TS shell:

### Files to add (recommended destinations)
Create new files in your repo (re-implement or copy depending on licence decision):

- `src/input/pointer.ts` — modelled after `emulators-ui/src/dom/pointer.ts` (event name lists + `getPointerState`) citeturn54view3  
- `src/input/virtual-joystick.ts` — modelled after `emulators-ui/src/controls/nipple.ts` (two-stick multitouch + mapping + tap logic) citeturn54view0  
- `src/input/mouse-look-nipple.ts` — modelled after `emulators-ui/src/controls/mouse/mouse-nipple.ts` (dynamic nipple → relative mouse deltas @16ms; tap→click) citeturn54view1turn54view3  
- `src/input/mouse-look-swipe.ts` — modelled after `emulators-ui/src/controls/mouse/mouse-swipe.ts` (swipe look; tap-vs-drag thresholding) citeturn54view2  

### Dependencies/build steps
- Add npm dependency: `nipplejs` (emulators-ui uses `require("nipplejs")`). citeturn54view0turn54view4  
- Ensure your bundler supports that import style (or switch to ESM import).

### Adapter stubs you’ll need to write
Replace these emulators-ui-specific hooks with your doom-wasm equivalents:

- `layers.fireKeyDown(keyCode) / fireKeyUp / fireKeyPress` → your “send key event into doom-wasm” function. citeturn54view0  
- `ci.sendMouseButton(button, pressed)` and `(ci as any).sendMouseRelativeMotion(dx, dy)` → your “send mouse button / relative movement into doom-wasm” function. citeturn54view1turn54view2  

A practical approach in a browser engine is:
- dispatch synthetic `KeyboardEvent`/`MouseEvent` to the canvas, *or*
- call a wasm-exported function if doom-wasm exposes one (preferred for determinism).

## Do you want me to fetch these raw files and prepare a patch branch next?