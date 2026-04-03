import { afterAll, beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright-core";

const previewPort = String(45_000 + Math.floor(Math.random() * 1_000));
const baseUrl = `http://127.0.0.1:${previewPort}`;

type ShellDebugState = {
  launchState: string;
  isLandscapeViewport: boolean;
  inGame: boolean;
  showRotatePrompt: boolean;
};

let browser: Browser;
let previewServer: Bun.Server | null = null;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(url: string) {
  for (let attempt = 0; attempt < 80; attempt += 1) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch (_error) {}

    await sleep(250);
  }

  throw new Error(`Timed out waiting for preview server at ${url}`);
}

async function getShellState(page: Page): Promise<ShellDebugState> {
  return page.evaluate(() => (window as any).__doomShellDebug.getState());
}

async function launchIntoGameplay(page: Page) {
  await page.goto(`${baseUrl}/?touch=1`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Freedoom Phase 1" }).click();
  await page.waitForFunction(() => {
    const state = (window as any).__doomShellDebug?.getState?.();
    return state?.launchState === "playing" && state?.inGame === true;
  });
}

beforeAll(async () => {
  const distDir = join(process.cwd(), "dist");

  previewServer = Bun.serve({
    hostname: "127.0.0.1",
    port: Number(previewPort),
    async fetch(request) {
      const url = new URL(request.url);
      let pathname = decodeURIComponent(url.pathname);

      if (pathname === "/") {
        pathname = "/index.html";
      }

      const file = Bun.file(join(distDir, pathname.slice(1)));
      if (await file.exists()) {
        return new Response(file);
      }

      return new Response(Bun.file(join(distDir, "index.html")));
    },
  });

  await waitForServer(baseUrl);

  browser = await chromium.launch({
    channel: "chrome",
    headless: true,
  });
}, 60_000);

afterAll(async () => {
  await browser?.close();

  if (previewServer) {
    previewServer.stop(true);
  }
});

describe("mobile gameplay runtime", () => {
  test(
    "uses the runtime-owned control lane in landscape",
    async () => {
      const page = await browser.newPage({
        viewport: { width: 844, height: 390 },
        isMobile: true,
        hasTouch: true,
      });

      await launchIntoGameplay(page);

      const shellState = await getShellState(page);
      expect(shellState.inGame).toBe(true);
      expect(shellState.isLandscapeViewport).toBe(true);
      expect(shellState.showRotatePrompt).toBe(false);

      expect(await page.getByRole("button", { name: "EXIT" }).count()).toBe(0);
      expect(await page.getByText("MOVE").count()).toBe(0);

      const frame = page.frameLocator("iframe");
      expect(await frame.getByRole("button", { name: "Prev" }).isVisible()).toBe(true);
      expect(await frame.getByRole("button", { name: "Next" }).isVisible()).toBe(true);
      expect(await frame.getByRole("button", { name: "Use" }).isVisible()).toBe(true);
      expect(await frame.getByRole("button", { name: "Fire" }).isVisible()).toBe(true);
      expect(await frame.getByRole("button", { name: "Run" }).isVisible()).toBe(true);

      const spikeState = await frame.locator("body").evaluate(() => (window as any).__doomSpikeDebug.getState());
      expect(spikeState.engineId).toBe("wasm-doom");
      expect(spikeState.started).toBe(true);
      expect(spikeState.files.some((file: any) => file.filename === "freedoom1.wad")).toBe(true);

      const canvasMetrics = await frame.locator("canvas").evaluate((canvas) => {
        const rect = canvas.getBoundingClientRect();
        return {
          width: rect.width,
          height: rect.height,
          left: rect.left,
          top: rect.top,
          viewportWidth: window.innerWidth,
          viewportHeight: window.innerHeight,
        };
      });

      expect(canvasMetrics.width).toBeLessThanOrEqual(canvasMetrics.viewportWidth + 1);
      expect(canvasMetrics.height).toBeLessThanOrEqual(canvasMetrics.viewportHeight + 1);
      expect(canvasMetrics.left).toBeGreaterThanOrEqual(-1);
      expect(canvasMetrics.top).toBeGreaterThanOrEqual(-1);

      await page.close();
    },
    30_000,
  );

  test(
    "keeps portrait gameplay behind rotate guidance",
    async () => {
      const page = await browser.newPage({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      });

      await launchIntoGameplay(page);

      const shellState = await getShellState(page);
      expect(shellState.inGame).toBe(true);
      expect(shellState.isLandscapeViewport).toBe(false);
      expect(shellState.showRotatePrompt).toBe(true);
      expect(await page.getByRole("heading", { name: "Rotate to play" }).isVisible()).toBe(true);
      expect(await page.getByRole("button", { name: "EXIT" }).count()).toBe(0);
      expect(await page.getByText("MOVE").count()).toBe(0);

      await page.close();
    },
    30_000,
  );
});
