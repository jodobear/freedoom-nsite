# Codex Paste-In

Use this text as the initial instruction for the coding agent.

---

Read the repository docs in this exact order:

1. `AGENTS.md`
2. `09-LOCKED-DECISIONS.md`
3. `01-MASTER-SPEC.md`
4. `02-GATE-T-RESEARCH.md`
5. `03-ARCHITECTURE.md`
6. `04-DATA-CONTRACTS.md`
7. `05-BUILD-PLAN.md`
8. `06-ACCEPTANCE-TESTS.md`

You are building a Doom/Freedoom browser app deployed as an nsite.

Locked decisions:
- use Applesauce as the primary Nostr SDK family
- do not create `AGENT-BRIEF.md`
- keep the solution WASM + TypeScript as much as possible
- do not start v0.1 implementation until Gate T is complete
- ship with Freedoom
- support BYO IWAD and PWAD
- v0.1 / v0.2 / v0.3 / v0.4 roadmap labels are fixed

Your first task is **Gate T**:
- evaluate the shortlisted Doom engine candidates
- evaluate touch/input path
- create the required Gate T notes
- choose the engine and touch path explicitly
- write `docs/gate-t/FINAL-DECISION.md`

Do not quietly choose an engine during implementation.

After Gate T:
- implement v0.1 only
- do not pull v0.2+ work into v0.1
- use an `EngineAdapter` boundary
- use Applesauce for Nostr login, publish, query, and React integration
- keep the app static and nsite-deployable

Definition of done for current lane:
- Gate T completed
- v0.1 implemented
- acceptance tests passing or documented with precise blockers

Important restrictions:
- no custom backend for v0.1–v0.3
- no commercial Doom WAD bundling
- no auto-upload of local WAD files
- no hand-rolled nsite protocol publishing
- no agent brief file

Deliver work in small commits with updated docs.
