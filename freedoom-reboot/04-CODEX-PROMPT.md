You are rebooting the existing Freedoom project.

Read only these files first, in order:

1. AGENTS.md
2. 01-REBOOT-CHARTER.md
3. 02-IMPLEMENTATION-SPEC.md
4. 03-EXECUTION-PLAN.md

Rules:

- Create a new branch for this reboot before making reboot edits.
- Do not do the reboot work on `master`.
- Keep `master` as the untouched baseline while the reboot branch is developed.
- Treat the current implementation as disposable.
- It is fine to delete many files.
- Use `rebuild/freedoom-mobile-first` unless that name is unavailable.
- Do not let the current cloudflare/doom-wasm + custom NippleJS design influence the new implementation.
- Build around the wasm-doom runtime used by WAD Commander.
- If the exact WAD Commander-line upstream repo and commit cannot be pinned quickly and cleanly, fall back to Dwasm.
- Keep the runtime's existing touch controls authoritative.
- Do not add a second joystick layer or rebuild touch controls in the shell.
- Use TypeScript for the shell and Applesauce for Nostr.
- Target phone landscape and tablet landscape gameplay.
- Portrait is not a gameplay target in v0.1 beyond menus, loading, login, and file picking.
- v0.1 leaderboards are signed but honor-system, not replay-verified.

Your first tasks are:

1. create the reboot branch
2. verify reboot work is not happening on `master`
3. audit the repo and classify current code into keep / maybe keep / delete
4. pin the exact WAD Commander-line runtime repo and commit, or explicitly fall back to Dwasm
5. summarize the new architecture and what old code survives
6. wait for approval before large deletions or deep patches
