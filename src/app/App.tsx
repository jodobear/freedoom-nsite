import { useEffect, useRef, useState } from "react";
import { candidateAdapters } from "../engine/candidates";
import type { RunSnapshot, WadSource } from "../engine/adapter";

const freedoomWordmarkUrl = new URL("../../FREEDOOM-4-2-2026.png", import.meta.url).href;

const doomAdapter = candidateAdapters["wasm-doom"];

const bundledIwads = [
  {
    id: "freedoom1",
    label: "Freedoom Phase 1",
    url: "/assets/iwad/freedoom1.wad",
    name: "freedoom1.wad",
  },
  {
    id: "freedoom2",
    label: "Freedoom Phase 2",
    url: "/assets/iwad/freedoom2.wad",
    name: "freedoom2.wad",
  },
] as const;

type BundledIwadId = (typeof bundledIwads)[number]["id"];
type LaunchState = "idle" | "launching" | "playing" | "error";
type PreloadStatus = "idle" | "loading" | "ready" | "error";

type PreloadEntry = {
  status: PreloadStatus;
  bytes?: Uint8Array;
  promise?: Promise<Uint8Array>;
  error?: string;
};

const bundledById = Object.fromEntries(
  bundledIwads.map((iwad) => [iwad.id, iwad]),
) as Record<BundledIwadId, (typeof bundledIwads)[number]>;

function getDisplayConfig(touchMode: boolean) {
  return {
    touchMode,
    renderWidth: touchMode ? 960 : 1280,
    renderHeight: touchMode ? 600 : 800,
  };
}

function tryEnterFullscreen() {
  const element = document.documentElement as HTMLElement & {
    webkitRequestFullscreen?: () => Promise<void> | void;
  };

  if (document.fullscreenElement) {
    return false;
  }

  try {
    const request = element.requestFullscreen?.bind(element) ?? element.webkitRequestFullscreen;
    void request?.();
    return true;
  } catch (_error) {
    return false;
  }
}

function isLandscapeViewport() {
  return window.innerWidth > window.innerHeight;
}

function createInitialPreloadEntries() {
  return Object.fromEntries(
    bundledIwads.map((iwad) => [iwad.id, { status: "idle" } satisfies PreloadEntry]),
  ) as Record<BundledIwadId, PreloadEntry>;
}

export function App() {
  const mountRef = useRef<HTMLDivElement>(null);
  const preloadCacheRef = useRef<Record<BundledIwadId, PreloadEntry>>(createInitialPreloadEntries());
  const launchStateRef = useRef<LaunchState>("idle");
  const fullscreenAttemptsRef = useRef(0);
  const landscapeFullscreenRetryRef = useRef(false);

  const [selectedIwadId, setSelectedIwadId] = useState<BundledIwadId>("freedoom1");
  const [launchState, setLaunchState] = useState<LaunchState>("idle");
  const [statusText, setStatusText] = useState("Preparing bundled Freedoom...");
  const [lastLogLine, setLastLogLine] = useState("");
  const [snapshot, setSnapshot] = useState<RunSnapshot>({
    inGame: false,
    paused: false,
  });
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [isLandscapeMode, setIsLandscapeMode] = useState(() => isLandscapeViewport());
  const [preloadStatus, setPreloadStatus] = useState<Record<BundledIwadId, PreloadStatus>>({
    freedoom1: "idle",
    freedoom2: "idle",
  });

  useEffect(() => {
    launchStateRef.current = launchState;
  }, [launchState]);

  const requestFullscreenFromShell = () => {
    fullscreenAttemptsRef.current += 1;
    return tryEnterFullscreen();
  };

  const updatePreloadStatus = (id: BundledIwadId, status: PreloadStatus) => {
    setPreloadStatus((current) => ({
      ...current,
      [id]: status,
    }));
  };

  const ensureBundledIwadLoaded = async (id: BundledIwadId) => {
    const cached = preloadCacheRef.current[id];
    if (cached.bytes) {
      return cached.bytes;
    }

    if (cached.promise) {
      return cached.promise;
    }

    const { url } = bundledById[id];
    updatePreloadStatus(id, "loading");

    const promise = fetch(url)
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Failed to preload ${url}: ${response.status}`);
        }

        const bytes = new Uint8Array(await response.arrayBuffer());
        preloadCacheRef.current[id] = {
          status: "ready",
          bytes,
        };
        updatePreloadStatus(id, "ready");
        return bytes;
      })
      .catch((error) => {
        preloadCacheRef.current[id] = {
          status: "error",
          error: error instanceof Error ? error.message : "Preload failed",
        };
        updatePreloadStatus(id, "error");
        throw error;
      });

    preloadCacheRef.current[id] = {
      status: "loading",
      promise,
    };

    return promise;
  };

  const getBundledIwadSource = async (id: BundledIwadId): Promise<WadSource> => {
    const entry = bundledById[id];
    const bytes = await ensureBundledIwadLoaded(id);
    return {
      kind: "buffer",
      name: entry.name,
      bytes,
    };
  };

  useEffect(() => {
    const forceTouchMode = new URLSearchParams(window.location.search).get("touch") === "1";
    const media = window.matchMedia("(pointer: coarse)");
    const syncTouchMode = () => {
      setIsTouchDevice(forceTouchMode || media.matches || navigator.maxTouchPoints > 0);
    };

    syncTouchMode();
    media.addEventListener("change", syncTouchMode);
    return () => {
      media.removeEventListener("change", syncTouchMode);
    };
  }, []);

  useEffect(() => {
    const syncOrientation = () => {
      setIsLandscapeMode(isLandscapeViewport());
    };

    syncOrientation();
    window.addEventListener("resize", syncOrientation);
    window.addEventListener("orientationchange", syncOrientation);

    return () => {
      window.removeEventListener("resize", syncOrientation);
      window.removeEventListener("orientationchange", syncOrientation);
    };
  }, []);

  useEffect(() => {
    const mountEl = mountRef.current;
    if (!mountEl) {
      return;
    }

    const unsubscribeLog = doomAdapter.onLog?.((line) => {
      setLastLogLine(line);
      const statusMatch = line.match(/^\[status\]\s*(.*)$/);
      if (statusMatch?.[1]) {
        setStatusText(statusMatch[1]);
      }
    });

    const unsubscribeSnapshot = doomAdapter.onSnapshot?.((nextSnapshot) => {
      setSnapshot(nextSnapshot);
      if (nextSnapshot.inGame) {
        setLaunchState("playing");
        setStatusText("Freedoom is live.");
      }
    });

    void doomAdapter.mount(mountEl);

    return () => {
      unsubscribeLog?.();
      unsubscribeSnapshot?.();
      void doomAdapter.unmount();
    };
  }, []);

  useEffect(() => {
    void doomAdapter.setDisplayConfig?.(getDisplayConfig(isTouchDevice));
  }, [isTouchDevice]);

  useEffect(() => {
    (window as Window & {
      __doomShellDebug?: {
        getState: () => {
          launchState: LaunchState;
          statusText: string;
          lastLogLine: string;
          selectedIwadId: BundledIwadId;
          isTouchDevice: boolean;
          isLandscapeViewport: boolean;
          inGame: boolean;
          paused: boolean;
          showRotatePrompt: boolean;
          fullscreenAttempts: number;
          preloadStatus: Record<BundledIwadId, PreloadStatus>;
          selectedPreloadStatus: PreloadStatus;
          launchCacheMode: "ready" | "finishing" | "cold" | null;
        };
      };
    }).__doomShellDebug = {
      getState: () => ({
        launchState,
        statusText,
        lastLogLine,
        selectedIwadId,
        engineId: doomAdapter.id,
        isTouchDevice,
        isLandscapeViewport: isLandscapeMode,
        inGame: snapshot.inGame,
        paused: snapshot.paused,
        showRotatePrompt: isTouchDevice && snapshot.inGame && !isLandscapeMode,
        fullscreenAttempts: fullscreenAttemptsRef.current,
        preloadStatus,
        selectedPreloadStatus: preloadStatus[selectedIwadId],
        launchCacheMode:
          preloadStatus[selectedIwadId] === "ready"
            ? "ready"
            : preloadStatus[selectedIwadId] === "loading"
              ? "finishing"
              : launchState === "launching"
                ? "cold"
                : null,
      }),
    };
  }, [
    isLandscapeMode,
    isTouchDevice,
    lastLogLine,
    launchState,
    preloadStatus,
    selectedIwadId,
    snapshot.inGame,
    snapshot.paused,
    statusText,
  ]);

  useEffect(() => {
    let cancelled = false;

    const preloadPhaseTwo = () => {
      if (cancelled) {
        return;
      }

      const run = () => {
        if (!cancelled) {
          void ensureBundledIwadLoaded("freedoom2");
        }
      };

      const idleWindow = window as Window & {
        requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
      };

      if (idleWindow.requestIdleCallback) {
        idleWindow.requestIdleCallback(run, { timeout: 1200 });
        return;
      }

      globalThis.setTimeout(run, 280);
    };

    window.setTimeout(() => {
      setStatusText("Preloading Freedoom...");
      void ensureBundledIwadLoaded("freedoom1")
        .catch(() => {})
        .finally(() => {
          if (!cancelled && launchStateRef.current === "idle") {
            setStatusText("Choose a phase to launch.");
          }
          preloadPhaseTwo();
        });
    }, 0);

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isTouchDevice || launchState !== "playing") {
      return;
    }

    const onResize = () => {
      void doomAdapter.setDisplayConfig?.(getDisplayConfig(true));

      if (document.fullscreenElement) {
        landscapeFullscreenRetryRef.current = false;
        return;
      }

      if (isLandscapeViewport() && !landscapeFullscreenRetryRef.current) {
        landscapeFullscreenRetryRef.current = true;
        requestFullscreenFromShell();
      }
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("orientationchange", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("orientationchange", onResize);
    };
  }, [isTouchDevice, launchState]);

  const launchFreedoom = async (bundleId: BundledIwadId) => {
    setSelectedIwadId(bundleId);
    setLaunchState("launching");
    setLastLogLine("");
    setSnapshot({ inGame: false, paused: false });
    landscapeFullscreenRetryRef.current = false;

    if (isTouchDevice) {
      requestFullscreenFromShell();
    }

    try {
      const preloadEntry = preloadCacheRef.current[bundleId];
      if (preloadEntry.bytes) {
        setStatusText("Preparing engine...");
      } else if (preloadEntry.promise) {
        setStatusText("Finishing preload...");
      } else {
        setStatusText("Preloading Freedoom...");
      }

      const iwadSource = await getBundledIwadSource(bundleId);
      setStatusText("Preparing engine...");
      await doomAdapter.reset();
      await doomAdapter.setDisplayConfig?.(getDisplayConfig(isTouchDevice));
      await doomAdapter.loadIwad(iwadSource);
      await doomAdapter.loadPwads([]);
      setStatusText("Starting game...");
      await doomAdapter.start();
    } catch (error) {
      setLaunchState("error");
      setStatusText(error instanceof Error ? error.message : "Launch failed.");
    }
  };

  const focusGameFrame = () => {
    const frame = mountRef.current?.querySelector<HTMLIFrameElement>("iframe");
    frame?.focus();
    frame?.contentWindow?.focus();
  };

  const toggleGameMenu = () => {
    focusGameFrame();
    const action = snapshot.paused ? doomAdapter.resume() : doomAdapter.pause();
    void action.finally(() => {
      window.setTimeout(focusGameFrame, 0);
    });
  };

  const showRotatePrompt = isTouchDevice && snapshot.inGame && !isLandscapeMode;
  const showDesktopHud = !isTouchDevice && snapshot.inGame && !showRotatePrompt;

  return (
    <main className="play-shell" data-launch-state={launchState} data-in-game={snapshot.inGame ? "1" : "0"}>
      <section className="play-stage">
        <div ref={mountRef} className="engine-surface" />

        {showRotatePrompt ? (
          <section className="rotate-screen" aria-live="polite">
            <div className="rotate-screen-inner">
              <p className="rotate-screen-kicker">Gameplay is landscape-only</p>
              <h2>Rotate to play</h2>
              <p>Keep portrait for menus, loading, login, and file picking.</p>
            </div>
          </section>
        ) : null}

        {showDesktopHud ? (
          <section className="game-hud" aria-label="Desktop controls">
            <div className="game-hud-copy">
              <strong>Keyboard</strong>
              <span>WASD/arrows move | Ctrl fire | Space use | Esc menu</span>
            </div>
            <button
              type="button"
              className="game-menu-button"
              aria-label={snapshot.paused ? "Resume gameplay" : "Open in-game menu"}
              onClick={toggleGameMenu}
            >
              {snapshot.paused ? "RESUME" : "MENU"}
            </button>
          </section>
        ) : null}

        {launchState !== "playing" ? (
          <section className="launcher-screen" aria-live="polite">
            <div className="launcher-inner">
              <img className="launcher-mark" src="/doom.png" alt="" />
              <img className="launcher-wordmark" src={freedoomWordmarkUrl} alt="Freedoom" />
              <div className="launcher-actions">
                {bundledIwads.map((iwad) => (
                  <button
                    key={iwad.id}
                    type="button"
                    className={selectedIwadId === iwad.id ? "phase-button selected" : "phase-button"}
                    disabled={launchState === "launching"}
                    onClick={() => launchFreedoom(iwad.id)}
                  >
                    {iwad.label}
                  </button>
                ))}
              </div>
              <p className="launcher-status">{statusText}</p>
            </div>
          </section>
        ) : null}
      </section>

      <div className="debug-probe" aria-hidden="true">
        <span data-testid="launch-state">{launchState}</span>
        <span data-testid="status-text">{statusText}</span>
        <span data-testid="last-log-line">{lastLogLine}</span>
        <span data-testid="selected-iwad">{selectedIwadId}</span>
      </div>
    </main>
  );
}
