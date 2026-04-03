# Freedoom Nsite — Codex Packet (Revised)

This directory is the authoritative handoff packet for building a **Doom/Freedoom web app deployed as an nsite**.

This revision incorporates these locked changes:

- **Use Applesauce as the primary Nostr SDK family**
- **Do not create or maintain an `AGENT-BRIEF.md`**
- **Add a mandatory research gate (`Gate T`) before v0.1 implementation**
- **Bias the solution toward WASM + TypeScript as much as possible**
- **Keep v0.1 / v0.2 / v0.3 / v0.4 roadmap naming**

## Read order

1. `AGENTS.md`
2. `09-LOCKED-DECISIONS.md`
3. `01-MASTER-SPEC.md`
4. `02-GATE-T-RESEARCH.md`
5. `03-ARCHITECTURE.md`
6. `04-DATA-CONTRACTS.md`
7. `05-BUILD-PLAN.md`
8. `06-ACCEPTANCE-TESTS.md`
9. `08-CODEX-PASTE-IN.md`
10. `10-REFERENCES.md`
11. `11-APP-CONSTANTS.json`

## Source of truth precedence

If documents conflict, use this order:

1. `AGENTS.md`
2. `09-LOCKED-DECISIONS.md`
3. `01-MASTER-SPEC.md`
4. `02-GATE-T-RESEARCH.md`
5. `03-ARCHITECTURE.md`
6. `04-DATA-CONTRACTS.md`
7. `05-BUILD-PLAN.md`
8. `06-ACCEPTANCE-TESTS.md`

## Critical rule

**Do not begin v0.1 implementation until Gate T is complete and a concrete engine + touch path is selected.**

The purpose of Gate T is to prevent the coding agent from making hidden product and architecture decisions that should instead be made explicitly and documented.

## What this packet is for

This packet is written so a coding agent can:

- understand the product without guessing intent
- understand which decisions are locked
- understand which decision is intentionally deferred to research
- implement the project in the right lane without drifting into side quests

## What is intentionally absent

- No `AGENT-BRIEF.md`
- No speculative v0.4 implementation plan beyond architecture placeholders
- No commitment to a Doom engine before Gate T concludes
