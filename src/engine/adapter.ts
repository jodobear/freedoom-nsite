import type {
  KeyboardInput,
  MouseButtonInput,
  MouseMoveInput,
  MouseWheelInput,
} from "../touch/types";

export type EngineCapabilities = {
  nativeTouch: boolean;
  externalTouchOverlay: boolean;
  byoiwad: boolean;
  pwad: boolean;
  multiPwad: boolean;
  saves: boolean;
  jsEvents: boolean;
  gamepad: boolean;
  multiplayerHints: boolean;
};

export type WadSource =
  | { kind: "bundled"; id: string; url: string; sha256?: string }
  | { kind: "file"; file: File; sha256?: string }
  | { kind: "buffer"; name: string; bytes: Uint8Array; sha256?: string }
  | { kind: "blob-url"; url: string; sha256?: string };

export type EngineDisplayConfig = {
  touchMode: boolean;
  renderWidth: number;
  renderHeight: number;
};

export type RunSnapshot = {
  inGame: boolean;
  paused: boolean;
  mapId?: string;
  episode?: string;
  timeMs?: number;
  score?: number;
  kills?: number;
  items?: number;
  secrets?: number;
  completed?: boolean;
  death?: boolean;
};

export interface EngineAdapter {
  readonly id: string;
  readonly label: string;
  getCapabilities(): EngineCapabilities;
  mount(el: HTMLElement): Promise<void>;
  unmount(): Promise<void>;
  loadIwad(iwad: WadSource): Promise<void>;
  loadPwads(pwads: WadSource[]): Promise<void>;
  start(): Promise<void>;
  pause(): Promise<void>;
  resume(): Promise<void>;
  reset(): Promise<void>;
  applyTouchInput?(input: unknown): void;
  applyKeyboardInput?(input: KeyboardInput): void;
  applyMouseMove?(input: MouseMoveInput): void;
  applyMouseButton?(input: MouseButtonInput): void;
  applyMouseWheel?(input: MouseWheelInput): void;
  setCaptureState?(captured: boolean): void;
  setDisplayConfig?(config: EngineDisplayConfig): Promise<void> | void;
  onSnapshot?(cb: (snapshot: RunSnapshot) => void): () => void;
  onLog?(cb: (line: string) => void): () => void;
}
