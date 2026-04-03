import type {
  EngineAdapter,
  EngineCapabilities,
  EngineDisplayConfig,
  RunSnapshot,
  WadSource,
} from "./adapter";
import type {
  KeyboardInput,
  MouseButtonInput,
  MouseMoveInput,
  MouseWheelInput,
  TouchInput,
} from "../touch/types";

type SerializedWad =
  | { kind: "url"; name: string; url: string }
  | { kind: "buffer"; name: string; bytes: Uint8Array };

type BridgeMessage =
  | { source: "gate-t-spike"; engineId: string; type: "ready" }
  | { source: "gate-t-spike"; engineId: string; type: "status"; payload: { text: string } }
  | { source: "gate-t-spike"; engineId: string; type: "log"; payload: { line: string } }
  | {
      source: "gate-t-spike";
      engineId: string;
      type: "snapshot";
      payload: RunSnapshot;
    };

const shellSource = "gate-t-shell";

function sanitizeFileName(name: string) {
  const trimmed = name.trim().toLowerCase();
  return trimmed.replace(/[^a-z0-9._-]+/g, "-");
}

function fileNameFromUrl(url: string, fallbackName: string) {
  const fromUrl = url.split("/").pop();
  return sanitizeFileName(fromUrl && fromUrl.length > 0 ? fromUrl : fallbackName);
}

async function serializeWadSource(source: WadSource): Promise<SerializedWad> {
  switch (source.kind) {
    case "bundled":
      return {
        kind: "url",
        name: fileNameFromUrl(source.url, `${source.id}.wad`),
        url: source.url,
      };
    case "blob-url":
      return {
        kind: "url",
        name: fileNameFromUrl(source.url, "external.wad"),
        url: source.url,
      };
    case "file":
      return {
        kind: "buffer",
        name: sanitizeFileName(source.file.name),
        bytes: new Uint8Array(await source.file.arrayBuffer()),
      };
    case "buffer":
      return {
        kind: "buffer",
        name: sanitizeFileName(source.name),
        bytes: source.bytes,
      };
  }
}

export class IframeEngineAdapter implements EngineAdapter {
  private mountEl: HTMLElement | null = null;
  private frame: HTMLIFrameElement | null = null;
  private readyPromise: Promise<void> = Promise.resolve();
  private resolveReady: (() => void) | null = null;
  private currentIwad: SerializedWad | null = null;
  private currentPwads: SerializedWad[] = [];
  private currentDisplayConfig: EngineDisplayConfig = {
    touchMode: false,
    renderWidth: 1280,
    renderHeight: 800,
  };
  private snapshotSubscribers = new Set<(snapshot: RunSnapshot) => void>();
  private logSubscribers = new Set<(line: string) => void>();

  constructor(
    public readonly id: string,
    public readonly label: string,
    private readonly spikePath: string,
    private readonly capabilities: EngineCapabilities,
  ) {}

  getCapabilities() {
    return this.capabilities;
  }

  async mount(el: HTMLElement) {
    this.mountEl = el;
    this.attachFrame();
    await this.readyPromise;
  }

  async unmount() {
    window.removeEventListener("message", this.handleMessage);

    if (this.frame) {
      this.frame.remove();
      this.frame = null;
    }

    if (this.mountEl) {
      this.mountEl.innerHTML = "";
      this.mountEl = null;
    }
  }

  async loadIwad(iwad: WadSource) {
    this.currentIwad = await serializeWadSource(iwad);
    await this.pushContent();
  }

  async loadPwads(pwads: WadSource[]) {
    this.currentPwads = await Promise.all(pwads.map(serializeWadSource));
    await this.pushContent();
  }

  async start() {
    await this.pushContent();
    this.post("start");
  }

  async pause() {
    this.post("pause");
  }

  async resume() {
    this.post("resume");
  }

  async reset() {
    this.attachFrame();
    await this.readyPromise;
  }

  applyTouchInput(input: TouchInput) {
    this.post("touch-input", input);
  }

  applyKeyboardInput(input: KeyboardInput) {
    this.post("keyboard-input", input);
  }

  applyMouseMove(input: MouseMoveInput) {
    this.post("mouse-move", input);
  }

  applyMouseButton(input: MouseButtonInput) {
    this.post("mouse-button", input);
  }

  applyMouseWheel(input: MouseWheelInput) {
    this.post("mouse-wheel", input);
  }

  setCaptureState(captured: boolean) {
    this.post(captured ? "capture-start" : "capture-end");
  }

  async setDisplayConfig(config: EngineDisplayConfig) {
    this.currentDisplayConfig = config;
    await this.pushDisplayConfig();
  }

  onSnapshot(cb: (snapshot: RunSnapshot) => void) {
    this.snapshotSubscribers.add(cb);
    return () => {
      this.snapshotSubscribers.delete(cb);
    };
  }

  onLog(cb: (line: string) => void) {
    this.logSubscribers.add(cb);
    return () => {
      this.logSubscribers.delete(cb);
    };
  }

  private attachFrame() {
    if (!this.mountEl) {
      return;
    }

    window.removeEventListener("message", this.handleMessage);

    if (this.frame) {
      this.frame.remove();
    }

    this.readyPromise = new Promise<void>((resolve) => {
      this.resolveReady = resolve;
    });

    const frame = document.createElement("iframe");
    frame.className = "engine-frame";
    frame.src = this.spikePath;
    frame.title = `${this.label} spike`;
    frame.allow = "fullscreen";

    this.mountEl.innerHTML = "";
    this.mountEl.appendChild(frame);
    this.frame = frame;

    window.addEventListener("message", this.handleMessage);
  }

  private async pushContent() {
    await this.readyPromise;
    this.post("set-content", {
      iwad: this.currentIwad,
      pwads: this.currentPwads,
    });
  }

  private async pushDisplayConfig() {
    await this.readyPromise;
    this.post("set-display-config", this.currentDisplayConfig);
  }

  private post(type: string, payload?: unknown) {
    this.frame?.contentWindow?.postMessage(
      {
        source: shellSource,
        engineId: this.id,
        type,
        payload,
      },
      window.location.origin,
    );
  }

  private handleMessage = (event: MessageEvent<BridgeMessage>) => {
    if (event.origin !== window.location.origin) {
      return;
    }

    if (event.source !== this.frame?.contentWindow) {
      return;
    }

    const data = event.data;
    if (!data || data.source !== "gate-t-spike" || data.engineId !== this.id) {
      return;
    }

    switch (data.type) {
      case "ready":
        this.resolveReady?.();
        this.resolveReady = null;
        break;
      case "status":
        this.emitLog(`[status] ${data.payload.text}`);
        break;
      case "log":
        this.emitLog(data.payload.line);
        break;
      case "snapshot":
        this.snapshotSubscribers.forEach((cb) => cb(data.payload));
        break;
    }
  };

  private emitLog(line: string) {
    this.logSubscribers.forEach((cb) => cb(line));
  }
}
