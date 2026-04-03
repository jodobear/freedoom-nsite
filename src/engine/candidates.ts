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

export type CandidateId = "wasm-doom" | "doom-wasm" | "dwasm";

export const candidateRecords: CandidateRecord[] = [
  {
    id: "wasm-doom",
    label: "wasm-doom / WAD Commander",
    summary:
      "Browser-first runtime lane with the WAD Commander mobile control model and broader browser support.",
    strengths: [
      "Runtime-owned mobile touch model proven in WAD Commander",
      "IWAD, PWAD, DeHackEd, save, and browser storage support",
      "Better match for the reboot mobile-first target",
    ],
    risks: [
      "Integration is currently through a vendored browser bundle wrapper",
      "Result extraction is still thin and needs a dedicated score bridge",
      "Upstream source pinning remains a separate repo-management task",
    ],
    touchPath: "Runtime-owned drag look + side action buttons inside the wasm-doom shell",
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
  },
  {
    id: "doom-wasm",
    label: "cloudflare/doom-wasm",
    summary:
      "Clean browser/Emscripten boot path with a proven shell-owned mobile control story.",
    strengths: [
      "Explicit Module + preRun integration",
      "Public browser demo using dual virtual joysticks",
      "Safer v0.1 mobile/static delivery lane",
    ],
    risks: [
      "Chocolate Doom compatibility may narrow curated mod headroom",
      "Needs Freedoom adaptation from doom1.wad examples",
      "Result extraction still needs instrumentation",
    ],
    touchPath: "NippleJS dual-stick overlay in the TypeScript shell",
    capabilities: {
      nativeTouch: false,
      externalTouchOverlay: true,
      byoiwad: true,
      pwad: true,
      multiPwad: true,
      saves: false,
      jsEvents: true,
      gamepad: false,
      multiplayerHints: true,
    },
  },
  {
    id: "dwasm",
    label: "GMH-Code/Dwasm",
    summary:
      "Broader content-compatibility lane with stronger WAD support but a less explicit web integration surface.",
    strengths: [
      "Explicit Freedoom and PWAD support",
      "Local save support",
      "Better content headroom than Chocolate Doom",
    ],
    risks: [
      "Touch path is less clearly documented",
      "JS-visible lifecycle and result hooks are less explicit",
      "Mobile/browser polish still needs proof",
    ],
    touchPath: "NippleJS dual-stick overlay in the TypeScript shell",
    capabilities: {
      nativeTouch: true,
      externalTouchOverlay: true,
      byoiwad: true,
      pwad: true,
      multiPwad: true,
      saves: true,
      jsEvents: false,
      gamepad: true,
      multiplayerHints: false,
    },
  },
];

export const candidateAdapters: Record<CandidateId, EngineAdapter> = {
  "wasm-doom": new IframeEngineAdapter(
    candidateRecords[0]!.id,
    candidateRecords[0]!.label,
    "/spikes/wasm-doom/index.html",
    candidateRecords[0]!.capabilities,
  ),
  "doom-wasm": new IframeEngineAdapter(
    candidateRecords[1]!.id,
    candidateRecords[1]!.label,
    "/spikes/doom-wasm/index.html",
    candidateRecords[1]!.capabilities,
  ),
  dwasm: new IframeEngineAdapter(
    candidateRecords[2]!.id,
    candidateRecords[2]!.label,
    "/spikes/dwasm/index.html",
    candidateRecords[2]!.capabilities,
  ),
};
