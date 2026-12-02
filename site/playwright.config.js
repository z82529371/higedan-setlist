import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { defineConfig } from "@playwright/test";

function resolveCachedChromium() {
  if (process.env.PLAYWRIGHT_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_EXECUTABLE_PATH;
  }
  const cacheDir = path.join(os.homedir(), "AppData", "Local", "ms-playwright");
  if (!fs.existsSync(cacheDir)) return undefined;
  const dirs = fs.readdirSync(cacheDir).filter((d) => d.startsWith("chromium-")).sort().reverse();
  for (const d of dirs) {
    const exe = path.join(cacheDir, d, "chrome-win64", "chrome.exe");
    if (fs.existsSync(exe)) return exe;
  }
  return undefined;
}

const cachedExecutable = !process.env.CI ? resolveCachedChromium() : undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30000,
  retries: 0,
  use: {
    baseURL: "http://127.0.0.1:4173",
    headless: true,
    ...(cachedExecutable ? { launchOptions: { executablePath: cachedExecutable } } : {}),
  },
  webServer: {
    command: "node ./node_modules/vite/bin/vite.js preview --host 127.0.0.1 --port 4173 --strictPort",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: !process.env.CI,
    timeout: 30000,
  },
});
