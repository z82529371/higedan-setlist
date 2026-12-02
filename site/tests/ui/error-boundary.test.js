import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { loadModule, getReactAndRenderer } from "../helpers/vite-server.js";

const { React, renderToStaticMarkup } = await getReactAndRenderer();

describe("ErrorBoundary Ticket-Style Fallback", () => {
  it("renders children normally when no error is thrown", async () => {
    const { ErrorBoundary } = await loadModule("src/components/common/ErrorBoundary.jsx");
    const { I18nProvider } = await loadModule("src/lib/i18n.jsx");

    const html = renderToStaticMarkup(
      React.createElement(
        I18nProvider,
        { initialLocale: "zh-TW" },
        React.createElement(
          ErrorBoundary,
          null,
          React.createElement("div", { "data-testid": "ok-child" }, "Stage Ready")
        )
      )
    );

    assert.ok(html.includes('data-testid="ok-child"'));
    assert.ok(!html.includes('data-testid="app-error-boundary"'));
  });

  it("exposes getDerivedStateFromError and renders ticket-style fallback across all 4 locales", async () => {
    const { ErrorBoundary } = await loadModule("src/components/common/ErrorBoundary.jsx");
    const { I18nProvider } = await loadModule("src/lib/i18n.jsx");

    assert.deepEqual(ErrorBoundary.getDerivedStateFromError(new Error("boom")), { hasError: true });

    const locales = [
      { code: "zh-TW", title: "畫面暫時中斷", home: "回首頁" },
      { code: "en", title: "Display Interrupted", home: "Home" },
      { code: "ja", title: "表示が一時中断されました", home: "トップへ戻る" },
      { code: "ko", title: "화면 표시가 중단되었습니다", home: "홈으로" },
    ];

    for (const { code, title, home } of locales) {
      const instance = new ErrorBoundary({ onReturnHome: () => {} });
      instance.state = { hasError: true };
      const fallbackElement = instance.render();
      const html = renderToStaticMarkup(
        React.createElement(I18nProvider, { initialLocale: code }, fallbackElement)
      );

      assert.ok(html.includes('data-testid="app-error-boundary"'), `[${code}] Missing error boundary container`);
      assert.ok(html.includes('role="alert"'), `[${code}] Missing alert role`);
      assert.ok(html.includes("STAGE NOTICE"), `[${code}] Missing STAGE NOTICE stamp`);
      assert.ok(html.includes(title), `[${code}] Missing localized title "${title}"`);
      assert.ok(html.includes(home), `[${code}] Missing localized home button "${home}"`);
    }
  });
});
