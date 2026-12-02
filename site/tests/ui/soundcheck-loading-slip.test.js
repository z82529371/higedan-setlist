import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { loadModule, getReactAndRenderer } from "../helpers/vite-server.js";

const { React, renderToStaticMarkup } = await getReactAndRenderer();

describe("SoundcheckLoadingSlip & Pre-mount Shell", () => {
  it("renders Soundcheck ticket skeleton with localized loading copy across all 4 locales", async () => {
    const { SoundcheckLoadingSlip } = await loadModule("src/components/common/SoundcheckLoadingSlip.jsx");
    const { I18nProvider } = await loadModule("src/lib/i18n.jsx");

    const locales = [
      { code: "zh-TW", expected: "載入中…" },
      { code: "en", expected: "Loading…" },
      { code: "ja", expected: "読み込み中…" },
      { code: "ko", expected: "불러오는 중…" },
    ];

    for (const { code, expected } of locales) {
      const html = renderToStaticMarkup(
        React.createElement(
          I18nProvider,
          { initialLocale: code },
          React.createElement(SoundcheckLoadingSlip)
        )
      );

      assert.ok(html.includes('data-testid="route-loading-slip"'), `[${code}] Must render loading slip container`);
      assert.ok(html.includes('role="status"'), `[${code}] Must include status role`);
      assert.ok(html.includes("SOUNDCHECK"), `[${code}] Must include SOUNDCHECK stamp`);
      assert.ok(html.includes("LIVE ARCHIVE"), `[${code}] Must include LIVE ARCHIVE footer`);
      assert.ok(html.includes(expected), `[${code}] Must render localized loading text "${expected}"`);
    }
  });

  it("includes neutral pre-mount Soundcheck loading shell in site/index.html", () => {
    const indexPath = path.resolve(import.meta.dirname, "../../index.html");
    const html = fs.readFileSync(indexPath, "utf8");

    assert.ok(html.includes('data-testid="initial-loading-slip"'), "index.html must include initial loading slip");
    assert.ok(html.includes("pre-load-topbar"), "index.html must keep sticky gold topbar before hydration");
    assert.ok(html.includes(".notebook-grid"), "index.html must inline notebook grid before CSS bundle loads");
    assert.ok(html.includes("SOUNDCHECK"), "index.html must include SOUNDCHECK label");
    assert.ok(html.includes("LOADING…"), "index.html must include neutral LOADING… label");
    assert.ok(html.includes("prefers-reduced-motion"), "index.html must respect prefers-reduced-motion");
  });
});
