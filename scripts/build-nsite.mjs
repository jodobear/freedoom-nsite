import { cp, mkdir, rm, stat } from "node:fs/promises";
import { dirname, join } from "node:path";

const root = process.cwd();
const distDir = join(root, "dist");
const outDir = join(root, "dist-nsite");

const requiredEntries = [
  "index.html",
  "assets",
  "spikes/wasm-doom/index.html",
  "cp437.091650e3.ttf",
  "cp437.498b3e04.woff",
  "cp437.c239a3b0.eot",
  "doom.fbb6a7a8.wasm",
  "doom.png",
  "favicon.svg",
  "inspect.1234259e.js",
  "inspect.html",
  "service-worker.js",
  "src.f5a9bab8.js",
];

const forbiddenEntries = [
  "spikes/doom-wasm",
  "spikes/dwasm",
  "vendor",
  "v0.1",
  "freedoom1.44165401.wad",
  "freedoom2.e0fc3dfb.wad",
  "doom1.97be5d85.wad",
  "src.d9e3b45a.css",
];

async function assertExists(path) {
  try {
    await stat(path);
  } catch {
    throw new Error(`Missing required nsite asset: ${path}`);
  }
}

await assertExists(distDir);
await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

for (const entry of requiredEntries) {
  const source = join(distDir, entry);
  const target = join(outDir, entry);
  await assertExists(source);
  await mkdir(dirname(target), { recursive: true });
  await cp(source, target, { recursive: true });
}

for (const entry of forbiddenEntries) {
  try {
    await stat(join(outDir, entry));
    throw new Error(`Forbidden historical asset copied into dist-nsite: ${entry}`);
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Forbidden")) {
      throw error;
    }
  }
}

console.log(`Prepared nsite deploy folder: ${outDir}`);
