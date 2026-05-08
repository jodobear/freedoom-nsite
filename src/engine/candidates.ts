import type { EngineAdapter, EngineCapabilities, WadSource } from "./adapter";
import { IframeEngineAdapter } from "./iframeAdapter";

type CandidateRecord = {
  id: CandidateId;
  label: string;
  summary: string;
  strengths: string[];
  risks: string[];
  touchPath: string;
  capabilities: EngineCapabilities;
};

export type CandidateId = "wasm-doom";

const wasmDoomRecord: CandidateRecord = {
  id: "wasm-doom",
  label: "wasm-doom / WAD Commander",
  summary:
    "Browser-first static runtime lane with the WAD Commander mobile control model and broad browser support.",
  strengths: [
    "Runtime-owned mobile controls",
    "Bundled IWAD launch works as a static site",
    "Desktop and mobile landscape smoke tests pass",
  ],
  risks: [
    "Integration uses a vendored browser bundle wrapper",
    "Score/result extraction is intentionally out of scope for the base release",
    "Upstream source pinning remains future work",
  ],
  touchPath: "Runtime-owned controls inside the wasm-doom frame; no shell-owned mobile overlay.",
  capabilities: {
    nativeTouch: true,
    externalTouchOverlay: false,
    byoiwad: true,
    pwad: true,
    multiPwad: true,
    saves: true,
    jsEvents: true,
    gamepad: true,
    multiplayerHints: false,
  },
};

export const candidateRecords: CandidateRecord[] = [wasmDoomRecord];

export const candidateAdapters: Record<CandidateId, EngineAdapter> = {
  "wasm-doom": new IframeEngineAdapter(
    wasmDoomRecord.id,
    wasmDoomRecord.label,
    "/spikes/wasm-doom/index.html",
    wasmDoomRecord.capabilities,
  ),
};
