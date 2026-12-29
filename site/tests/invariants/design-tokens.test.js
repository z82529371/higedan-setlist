import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { parseRoute, routeHash } from "../../src/lib/routes.js";
import * as trackMod from "../../src/lib/track.js";

describe("9. Design Token Invariants & Dedicated URL Routes Seam (DESIGN.md, ADR-0101)", () => {
  it("exports parseRoute and routeHash from dedicated routes.js module with full bidirectional parity", () => {
    assert.ok(typeof parseRoute === "function");
    assert.ok(typeof routeHash === "object");
    assert.equal(routeHash.song("pretender"), "#/song/pretender");
    assert.equal(routeHash.show("1672276"), "#/show/1672276");
    assert.equal(routeHash.venue("日本武道館"), "#/venue/%E6%97%A5%E6%9C%AC%E6%AD%A6%E9%81%93%E9%A4%A8");
    assert.equal(routeHash.tour("arena-tour-2024-rejoice"), "#/tour/arena-tour-2024-rejoice");
    assert.equal(routeHash.map(), "#/map");
    assert.equal(routeHash.map("journey"), "#/map/journey");
    assert.equal(routeHash.map("島根縣"), "#/map/%E5%B3%B6%E6%A0%B9%E7%B8%A3");

    assert.deepEqual(parseRoute("#/song/pretender"), { kind: "song", value: "pretender" });
    assert.deepEqual(parseRoute("#/show/1672276"), { kind: "show", value: "1672276" });
    assert.deepEqual(parseRoute("#/venue/%E6%97%A5%E6%9C%AC%E6%AD%A6%E9%81%93%E9%A4%A8"), { kind: "venue", value: "日本武道館" });
    assert.deepEqual(parseRoute("#/tour/arena-tour-2024-rejoice"), { kind: "tour", value: "arena-tour-2024-rejoice" });
    assert.deepEqual(parseRoute("#/map"), { kind: "map", value: null });
    assert.deepEqual(parseRoute("#/map/journey"), { kind: "map", value: "journey" });
    assert.deepEqual(parseRoute("#/map/%E5%B3%B6%E6%A0%B9%E7%B8%A3"), { kind: "map", value: "島根縣" });
    assert.deepEqual(parseRoute("#/map/Shimane?lang=en"), { kind: "map", value: "Shimane", lang: "en" });
    assert.equal(parseRoute(""), null);
    assert.equal(parseRoute("#/unknown/123"), null);
  });

  it("ensures track.js re-exports parseRoute and routeHash for backwards compatibility", () => {
    assert.equal(trackMod.parseRoute, parseRoute);
    assert.equal(trackMod.routeHash, routeHash);
  });

  it("ensures routes.js stays pure Node ESM without .json imports", () => {
    const routesSrc = fs.readFileSync(
      path.resolve(import.meta.dirname, "../../src/lib/routes.js"),
      "utf8"
    );
    assert.equal(
      /from\s+["'][^"']*\.json["']/.test(routesSrc) ||
        /from\s+["']\.\/(?:domain|locales\/venues|venue-map)\.js["']/.test(routesSrc),
      false,
      "routes.js must stay free of .json-importing dependencies so pure-Node tests can import it without Vite"
    );
  });

  it("verifies style.css defines zero-blur shadow tokens under @theme and dark theme", () => {
    const stylePath = path.resolve(import.meta.dirname, "../../src/style.css");
    const cssContent = fs.readFileSync(stylePath, "utf8");

    // Verify all shadow tokens are configured with 0 blur
    const shadowTokens = ["2xs", "xs", "sm", "md", "lg", "xl", "2xl"];
    for (const token of shadowTokens) {
      const regex = new RegExp(`--shadow-${token}:\\s*\\d+(?:\\.\\d+)?px\\s+\\d+(?:\\.\\d+)?px\\s+0\\b`);
      assert.ok(
        regex.test(cssContent),
        `style.css must define zero-blur --shadow-${token} with 0 blur radius`
      );
    }
  });

  it("verifies all custom theme color tokens are declared in style.css under @theme and dark mode", () => {
    const stylePath = path.resolve(import.meta.dirname, "../../src/style.css");
    const cssContent = fs.readFileSync(stylePath, "utf8");

    // Extract tokens declared in @theme
    const themeBlockMatch = cssContent.match(/@theme\s*\{([^}]+)\}/s);
    assert.ok(themeBlockMatch, "style.css must contain @theme block");
    const themeBlock = themeBlockMatch[1];

    const declaredColors = new Set();
    for (const match of themeBlock.matchAll(/--color-([a-z0-9-]+):/g)) {
      declaredColors.add(match[1]);
    }

    // Extract tokens declared in dark mode html[data-theme="dark"]
    const darkBlockMatch = cssContent.match(/html\[data-theme=["']dark["']\]\s*\{([^}]+)\}/s);
    assert.ok(darkBlockMatch, "style.css must contain html[data-theme='dark'] block");
    const darkBlock = darkBlockMatch[1];

    const darkColors = new Set();
    for (const match of darkBlock.matchAll(/--color-([a-z0-9-]+):/g)) {
      darkColors.add(match[1]);
    }

    // Design system core tokens that must exist in both light and dark theme
    const requiredCoreTokens = [
      "paper",
      "card",
      "band",
      "band-ink",
      "ink",
      "muted",
      "line",
      "line-soft",
      "tape",
      "tape-tint",
      "tape-soft",
      "tape-edge",
      "request",
      "request-wash",
      "unreleased",
      "unreleased-wash",
      "premiere",
      "premiere-wash",
      "solo",
      "solo-wash",
      "pool",
      "pool-wash",
    ];

    for (const token of requiredCoreTokens) {
      assert.ok(
        declaredColors.has(token),
        `style.css @theme must declare --color-${token}`
      );
      assert.ok(
        darkColors.has(token),
        `style.css html[data-theme="dark"] must declare --color-${token}`
      );
    }
  });

  it("prohibits arbitrary unvetted hex color classes in UI components (DESIGN.md)", () => {
    const componentsDir = path.resolve(import.meta.dirname, "../../src/components");

    function findJsxFiles(dir) {
      let results = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(findJsxFiles(fullPath));
        } else if (entry.name.endsWith(".jsx")) {
          results.push(fullPath);
        }
      }
      return results;
    }

    const files = findJsxFiles(componentsDir);
    const violations = [];
    const hexClassRegex = /\b(?:text|bg|border|ring|outline)-\[#[0-9a-fA-F]{3,8}\]/g;

    for (const file of files) {
      const basename = path.basename(file);
      // MemorialCardModal defines physical offscreen cardstock raster styles (ADR-0100), but its badges must strictly use design tokens
      if (basename === "MemorialCardModal.jsx") {
        const content = fs.readFileSync(file, "utf8");
        const badgeSection = content.slice(content.indexOf("tabs.map"), content.indexOf("return ("));
        const badgeHexMatches = badgeSection.match(hexClassRegex);
        if (badgeHexMatches) {
          violations.push(`${basename} (badges): ${badgeHexMatches.join(", ")}`);
        }
        continue;
      }

      const content = fs.readFileSync(file, "utf8");
      const matches = content.match(hexClassRegex);
      if (matches) {
        const relPath = path.relative(componentsDir, file).replace(/\\/g, "/");
        violations.push(`${relPath}: ${matches.join(", ")}`);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Found unvetted arbitrary hex classes in UI components. Use semantic design tokens from DESIGN.md instead:\n${violations.join("\n")}`
    );
  });

  it("enforces The Theme Ink Pairing Rule: solid theme backgrounds must use text-band-ink (DESIGN.md)", () => {
    const srcDir = path.resolve(import.meta.dirname, "../../src");
    const solidBgRe = /^bg-(?:band|tape|pool)$/;
    const fixedTextRe = /^text-(?:ink|paper|white|black)(?:\/\d+)?$/;
    const themeTextRe = /^text-band-ink$/;
    const statefulVariants = new Set(["hover", "active", "group-hover"]);

    function walkFiles(dir, pattern) {
      let results = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(walkFiles(fullPath, pattern));
        } else if (pattern.test(entry.name)) {
          results.push(fullPath);
        }
      }
      return results;
    }

    function readLiteral(content, start) {
      const quote = content[start];
      let i = start + 1;
      while (i < content.length) {
        if (content[i] === "\\") i += 2;
        else if (content[i] === quote) break;
        else i++;
      }
      return { body: content.slice(start + 1, i), end: i };
    }

    function stripInterpolations(body) {
      let result = "";
      for (let i = 0; i < body.length; i++) {
        if (body[i] === "$" && body[i + 1] === "{") {
          let depth = 0;
          let j = i + 1;
          for (; j < body.length; j++) {
            if (body[j] === "{") depth++;
            else if (body[j] === "}") {
              depth--;
              if (depth === 0) break;
            }
          }
          result += " ";
          i = j;
          continue;
        }
        result += body[i];
      }
      return result;
    }

    // Only class attribute values are inspected so apostrophes in JSX prose and comments
    // (e.g. "isn't") cannot be mistaken for string delimiters.
    function collectClassNameChunks(content) {
      const chunks = [];
      const push = (text, index) => {
        if (/[\r\n]/.test(text)) return;
        if (/\b(?:bg|text|border)-/.test(text)) chunks.push({ text, index });
      };

      for (const match of content.matchAll(/className\s*=\s*/g)) {
        let i = match.index + match[0].length;
        const first = content[i];
        if (first === '"' || first === "'") {
          push(readLiteral(content, i).body, i);
          continue;
        }
        if (first !== "{") continue;

        let depth = 0;
        let j = i;
        while (j < content.length) {
          const ch = content[j];
          if (ch === '"' || ch === "'") {
            const literal = readLiteral(content, j);
            push(literal.body, j);
            j = literal.end + 1;
            continue;
          }
          if (ch === "`") {
            const literal = readLiteral(content, j);
            push(stripInterpolations(literal.body), j);
            for (let k = 0; k < literal.body.length; k++) {
              if (literal.body[k] !== '"' && literal.body[k] !== "'") continue;
              const inner = readLiteral(literal.body, k);
              push(inner.body, j + 1 + k);
              k = inner.end;
            }
            j = literal.end + 1;
            continue;
          }
          if (ch === "{") depth++;
          else if (ch === "}") {
            depth--;
            if (depth === 0) break;
          }
          j++;
        }
      }
      return chunks;
    }

    function collectConstantChunks(content) {
      const chunks = [];
      for (let i = 0; i < content.length; i++) {
        if (content[i] !== '"' && content[i] !== "'") continue;
        const literal = readLiteral(content, i);
        if (!/[\r\n]/.test(literal.body) && /\b(?:bg|text|border)-/.test(literal.body)) {
          chunks.push({ text: literal.body, index: i });
        }
        i = literal.end;
      }
      return chunks;
    }

    function splitVariant(token) {
      const index = token.lastIndexOf(":");
      return index === -1
        ? { variant: "", base: token }
        : { variant: token.slice(0, index), base: token.slice(index + 1) };
    }

    const sources = [
      ...walkFiles(srcDir, /\.jsx$/).map((file) => ({ file, collect: collectClassNameChunks })),
      { file: path.join(srcDir, "lib/constants.js"), collect: collectConstantChunks },
    ];

    const violations = [];
    for (const { file, collect } of sources) {
      const content = fs.readFileSync(file, "utf8");
      const relPath = path.relative(srcDir, file).replace(/\\/g, "/");
      for (const { text, index } of collect(content)) {
        const tokens = text.split(/\s+/).filter(Boolean);
        const parts = tokens.map(splitVariant);
        const line = content.slice(0, index).split("\n").length;

        const hasSolidBase = parts.some((p) => p.variant === "" && solidBgRe.test(p.base));
        const hasFixedBase = parts.some((p) => p.variant === "" && fixedTextRe.test(p.base));
        if (hasSolidBase && hasFixedBase) {
          violations.push(`${relPath}:${line} (solid theme background with fixed text)`);
          continue;
        }

        for (const state of statefulVariants) {
          const hasStateSolidBg = parts.some((p) => p.variant === state && solidBgRe.test(p.base));
          if (!hasStateSolidBg) continue;
          const hasStateThemeText = parts.some((p) => p.variant === state && themeTextRe.test(p.base));
          const hasStateFixedText = parts.some((p) => p.variant === state && fixedTextRe.test(p.base));
          if (hasStateFixedText || (!hasStateThemeText && hasFixedBase)) {
            violations.push(`${relPath}:${line} (${state}: theme background with fixed text)`);
            break;
          }
        }
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Solid theme backgrounds (bg-band/bg-tape/bg-pool, including hover/active/group-hover) must pair with text-band-ink, not fixed text-ink/text-paper/text-white/text-black (DESIGN.md The Theme Ink Pairing Rule):\n${violations.join("\n")}`
    );
  });

  it("verifies multi-lingual typography stacks and The Cue Monospace Rule (ADR-0112)", () => {
    const stylePath = path.resolve(import.meta.dirname, "../../src/style.css");
    const indexPath = path.resolve(import.meta.dirname, "../../index.html");
    const styleContent = fs.readFileSync(stylePath, "utf8");
    const indexContent = fs.readFileSync(indexPath, "utf8");

    // The Cue Monospace Rule invariant
    assert.ok(
      styleContent.includes('--font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace'),
      "style.css must enforce universal IBM Plex Mono invariant"
    );

    // Locale-specific isolated font stacks
    const requiredLangs = [":lang(ja)", ":lang(zh-TW)", ":lang(ko)", ":lang(en)"];
    for (const lang of requiredLangs) {
      assert.ok(
        styleContent.includes(lang),
        `style.css must define dedicated font stack for ${lang}`
      );
    }

    assert.ok(styleContent.includes('"Zen Kaku Gothic New"'), "style.css must include Zen Kaku Gothic New");
    assert.ok(styleContent.includes('"Noto Sans TC"'), "style.css must include Noto Sans TC");
    assert.ok(styleContent.includes('"Noto Sans KR"'), "style.css must include Noto Sans KR");
    assert.ok(styleContent.includes('"Plus Jakarta Sans"'), "style.css must include Plus Jakarta Sans");

    // Google Fonts link in index.html must load all required font families
    assert.ok(indexContent.includes("family=IBM+Plex+Mono"), "index.html must load IBM Plex Mono");
    assert.ok(indexContent.includes("family=M+PLUS+Rounded+1c"), "index.html must load M PLUS Rounded 1c");
    assert.ok(indexContent.includes("family=Noto+Sans+KR"), "index.html must load Noto Sans KR");
    assert.ok(indexContent.includes("family=Noto+Sans+TC"), "index.html must load Noto Sans TC");
    assert.ok(indexContent.includes("family=Plus+Jakarta+Sans"), "index.html must load Plus Jakarta Sans");
    assert.ok(indexContent.includes("family=Zen+Kaku+Gothic+New"), "index.html must load Zen Kaku Gothic New");
  });

  it("verifies venue-native-subtitle adheres to The Cue Monospace Rule (no font-mono on subtitles)", () => {
    const venueSlipPath = path.resolve(import.meta.dirname, "../../src/components/slips/VenueSlip.jsx");
    const content = fs.readFileSync(venueSlipPath, "utf8");
    const subtitleMatch =
      content.match(/data-testid=["']venue-native-subtitle["'][^>]*className=["']([^"']*)["']/) ||
      content.match(/className=["']([^"']*)["'][^>]*data-testid=["']venue-native-subtitle["']/);
    assert.ok(subtitleMatch, "venue-native-subtitle element must exist");
    assert.ok(
      !subtitleMatch[1].includes("font-mono"),
      "venue-native-subtitle must not use font-mono (The Cue Monospace Rule, DESIGN.md)"
    );
  });

  it("verifies commemorative card custom seat, notes, and stamp ink tokens and contrast invariants (Issue #36)", () => {
    const memorialModalPath = path.resolve(import.meta.dirname, "../../src/components/MemorialCardModal.jsx");
    const content = fs.readFileSync(memorialModalPath, "utf8");

    // 1. Must define data-testid elements for seat, notes, and stamp
    assert.ok(content.includes('data-testid="ticket-seat-badge"'), "MemorialCardModal must define ticket-seat-badge");
    assert.ok(content.includes('data-testid="ticket-notes-memo"'), "MemorialCardModal must define ticket-notes-memo");
    assert.ok(content.includes('data-testid="ticket-stamp"'), "MemorialCardModal must define ticket-stamp");

    // 2. Verified ticket custom note cards must have radius < 8px
    const noteMemoMatch = content.match(/data-testid=["']ticket-notes-memo["'][\s\S]*?className=\{`([^`]+)`\}/);
    assert.ok(noteMemoMatch, "Must find ticket-notes-memo className");
    assert.ok(
      !noteMemoMatch[1].includes("rounded-xl") && !noteMemoMatch[1].includes("rounded-2xl") && !noteMemoMatch[1].includes("rounded-lg"),
      "ticket-notes-memo must adhere to DESIGN.md card radius < 8px"
    );

    // 3. High-contrast ink tokens: small seat text (<14px) must strictly use high-contrast ink
    const seatBadgeMatch = content.match(/data-testid=["']ticket-seat-badge["'][\s\S]*?className=\{`([^`]+)`\}/);
    assert.ok(seatBadgeMatch, "Must find ticket-seat-badge className");
    assert.ok(
      seatBadgeMatch[1].includes("text-[#78350f]") && seatBadgeMatch[1].includes("text-[#111827]"),
      "ticket-seat-badge must use AAA high-contrast ink tokens (>=7:1 contrast)"
    );
  });

  it("enforces Touch Affordance Zero Shift Rule: elements with touch-stamp must not use active:scale-* (DESIGN.md, ADR-0102)", () => {
    const componentsDir = path.resolve(import.meta.dirname, "../../src/components");

    function findJsxFiles(dir) {
      let results = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(findJsxFiles(fullPath));
        } else if (entry.name.endsWith(".jsx")) {
          results.push(fullPath);
        }
      }
      return results;
    }

    function extractClassNames(content) {
      const classNames = [];
      const regex = /className\s*=\s*/g;
      let match;
      while ((match = regex.exec(content)) !== null) {
        const startIndex = regex.lastIndex;
        const firstChar = content[startIndex];
        if (firstChar === '"' || firstChar === "'") {
          const endQuote = content.indexOf(firstChar, startIndex + 1);
          if (endQuote !== -1) {
            classNames.push(content.slice(startIndex, endQuote + 1));
          }
        } else if (firstChar === "{") {
          let depth = 0;
          let inString = null;
          let i = startIndex;
          for (; i < content.length; i++) {
            const ch = content[i];
            if (inString) {
              if (ch === "\\") {
                i++;
              } else if (ch === inString) {
                inString = null;
              }
            } else {
              if (ch === '"' || ch === "'" || ch === "`") {
                inString = ch;
              } else if (ch === "{") {
                depth++;
              } else if (ch === "}") {
                depth--;
                if (depth === 0) {
                  classNames.push(content.slice(startIndex, i + 1));
                  break;
                }
              }
            }
          }
        }
      }
      return classNames;
    }

    const files = findJsxFiles(componentsDir);
    const violations = [];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      if (!content.includes("touch-stamp")) continue;

      const classNames = extractClassNames(content);
      for (const cls of classNames) {
        if (cls.includes("touch-stamp") && /active:scale-[^\s"'`]+/.test(cls)) {
          const relPath = path.relative(componentsDir, file).replace(/\\/g, "/");
          violations.push(`${relPath}: ${cls.slice(0, 80)}...`);
        }
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Touch Affordance Zero Shift Rule violated: touch-stamp provides flat ink feedback and must never be paired with active:scale-*:\n${violations.join("\n")}`
    );
  });

  it("enforces Touch Affordance Zero Shift Rule on slip stubs: src/components/slips must never use active:scale-* (ADR-0104)", () => {
    const slipsDir = path.resolve(import.meta.dirname, "../../src/components/slips");
    const files = fs.readdirSync(slipsDir).filter((f) => f.endsWith(".jsx"));
    const violations = [];

    for (const f of files) {
      const content = fs.readFileSync(path.join(slipsDir, f), "utf8");
      if (/active:scale-[^\s"'`]+/.test(content)) {
        violations.push(f);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Slip components must adhere to Zero Shift tactile ticket rules without active:scale-*: ${violations.join(", ")}`
    );
  });

  it("enforces High-Contrast Ink Rule: small badge and stamp text (<14px) must not use low-contrast text-muted (DESIGN.md)", () => {
    const dirs = [
      path.resolve(import.meta.dirname, "../../src/components/slips"),
      path.resolve(import.meta.dirname, "../../src/components/ticket-book"),
    ];
    const violations = [];
    const smallBadgeMutedRegex = /className={?["'`][^"'`>]*?(?:badge|stamp)[^"'`>]*?text-(?:[10px]|[11px])[^"'`>]*?text-muted/gi;

    for (const d of dirs) {
      for (const f of fs.readdirSync(d)) {
        if (!f.endsWith(".jsx")) continue;
        const fileContent = fs.readFileSync(path.join(d, f), "utf8");
        if (smallBadgeMutedRegex.test(fileContent)) {
          violations.push(f);
        }
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Small badge/stamp text (<14px) must strictly use high-contrast ink tokens (>= 7:1 AAA contrast, DESIGN.md), found text-muted in: ${violations.join(", ")}`
    );
  });

  it("enforces First-Class View Container Width Invariant: all top-level views must adhere to max-w-[960px] (DESIGN.md)", () => {
    const views = [
      { name: "LandingHero", path: path.resolve(import.meta.dirname, "../../src/components/LandingHero.jsx") },
      { name: "ArchiveLayout", path: path.resolve(import.meta.dirname, "../../src/components/layout/ArchiveLayout.jsx") },
      { name: "TicketBookPage", path: path.resolve(import.meta.dirname, "../../src/components/ticket-book/TicketBookPage.jsx") },
      { name: "JourneyPage", path: path.resolve(import.meta.dirname, "../../src/components/journey/JourneyPage.jsx") },
    ];

    for (const view of views) {
      const content = fs.readFileSync(view.path, "utf8");
      assert.ok(
        content.includes("max-w-[960px]"),
        `${view.name} must define outer container with max-w-[960px] (DESIGN.md)`
      );
      assert.ok(
        !content.includes("max-w-[1080px]"),
        `${view.name} must not use unauthorized max-w-[1080px]`
      );
      assert.ok(
        !content.includes("min-h-screen bg-paper"),
        `${view.name} must not paint opaque bg-paper over global notebook-grid background (ADR-0091, ADR-0093)`
      );
    }
  });

  it("enforces 540px Commemorative Card Modal Fluidity Invariant (CODING_STANDARDS.md)", () => {
    const cardModals = [
      { name: "MilestoneCardModal", path: path.resolve(import.meta.dirname, "../../src/components/ticket-book/MilestoneCardModal.jsx") },
    ];

    for (const modal of cardModals) {
      const content = fs.readFileSync(modal.path, "utf8");
      assert.ok(
        content.includes("w-full max-w-[540px]"),
        `${modal.name} must use fluid container 'w-full max-w-[540px]' for mobile responsiveness (CODING_STANDARDS.md)`
      );
      assert.ok(
        !content.includes('style={{ width: "540px"'),
        `${modal.name} must not use fixed inline width: 540px`
      );
      assert.ok(
        !content.includes("shrink-0 w-[540px]"),
        `${modal.name} must not use fixed non-fluid shrink-0 w-[540px]`
      );
    }
  });

  it("prohibits awkward militaristic jargon and leaked technical dimension suffixes (CODING_STANDARDS.md)", () => {
    const srcDir = path.resolve(import.meta.dirname, "../../src");

    function findCodeFiles(dir) {
      let results = [];
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(findCodeFiles(fullPath));
        } else if (/\.(?:jsx?|css)$/.test(entry.name)) {
          results.push(fullPath);
        }
      }
      return results;
    }

    const files = findCodeFiles(srcDir);
    const violations = [];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      const relPath = path.relative(srcDir, file).replace(/\\/g, "/");

      if (content.includes("遠征踏破")) {
        violations.push(`${relPath}: contains awkward term '遠征踏破' (use '參戰紀念' / LIVE MEMORIAL)`);
      }
      if (/\b540PX\b/.test(content)) {
        violations.push(`${relPath}: contains technical layout dimension '540PX'`);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Found forbidden terms or dimension leaks in site/src/:\n${violations.join("\n")}`
    );
  });

  it("prohibits oversized SaaS rounded corners (rounded-xl/2xl/3xl) in new components (DESIGN.md)", () => {
    const componentsDir = path.resolve(import.meta.dirname, "../../src/components");
    const legacyAllowlist = new Set([
      "MemorialCardModal.jsx",
    ]);

    function walkJsx(dir) {
      let results = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(walkJsx(fullPath));
        } else if (entry.name.endsWith(".jsx")) {
          results.push(fullPath);
        }
      }
      return results;
    }

    const violations = [];
    for (const file of walkJsx(componentsDir)) {
      const rel = path.relative(componentsDir, file).replace(/\\/g, "/");
      if (legacyAllowlist.has(rel)) continue;
      const content = fs.readFileSync(file, "utf8");
      if (/\brounded-(?:xl|2xl|3xl)\b/.test(content)) {
        violations.push(rel);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Components must adhere to ticket rounded-[3px]/rounded-full discipline (DESIGN.md). Found rounded-xl/2xl/3xl in: ${violations.join(", ")}`
    );
  });

  it("prohibits SaaS blur, soft shadows (md/lg/xl/2xl), and scale animations across components (DESIGN.md)", () => {
    const componentsDir = path.resolve(import.meta.dirname, "../../src/components");

    function walkJsx(dir) {
      let results = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(walkJsx(fullPath));
        } else if (entry.name.endsWith(".jsx")) {
          results.push(fullPath);
        }
      }
      return results;
    }

    const violations = [];
    const forbiddenRe = /\b(?:backdrop-blur-[a-z0-9-]+|shadow-(?:md|lg|xl|2xl)|(?:active|hover|group-hover):scale-[^\s"'`]+)\b/;
    for (const file of walkJsx(componentsDir)) {
      const rel = path.relative(componentsDir, file).replace(/\\/g, "/");
      const content = fs.readFileSync(file, "utf8");
      const match = content.match(forbiddenRe);
      if (match) {
        violations.push(`${rel} (${match[0]})`);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Components must follow Zero-Blur & Zero-Scale rules (DESIGN.md). Found violations in: ${violations.join(", ")}`
    );
  });

  it("prohibits decorative UI emojis (🔥 ✨ 🎯 💡 🌐) across components and locales (DESIGN.md)", () => {
    const componentsDir = path.resolve(import.meta.dirname, "../../src/components");
    const localesDir = path.resolve(import.meta.dirname, "../../src/lib/locales");
    const emojiRe = /[🔥✨🎯💡🌐]/u;

    function walkFiles(dir, ext) {
      let results = [];
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const fullPath = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          results = results.concat(walkFiles(fullPath, ext));
        } else if (entry.name.endsWith(ext)) {
          results.push(fullPath);
        }
      }
      return results;
    }

    const violations = [];
    for (const file of [...walkFiles(componentsDir, ".jsx"), ...walkFiles(localesDir, ".js")]) {
      const content = fs.readFileSync(file, "utf8");
      if (emojiRe.test(content)) {
        violations.push(path.relative(path.resolve(import.meta.dirname, "../../src"), file).replace(/\\/g, "/"));
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Decorative UI emojis must not be used in components or locales (DESIGN.md). Found in: ${violations.join(", ")}`
    );
  });

  it("enforces Unified BrandPageHeader & Slip Card Header invariants across all top-level pages", () => {
    const componentsDir = path.resolve(import.meta.dirname, "../../src/components");
    const topLevelPages = [
      "layout/ArchiveHeader.jsx",
      "ticket-book/TicketBookPage.jsx",
      "ranking/RankingPage.jsx",
      "releases/ReleasesPage.jsx",
      "journey/JourneyPage.jsx",
    ];
    const slipCardPages = topLevelPages.slice(1);

    for (const rel of topLevelPages) {
      const content = fs.readFileSync(path.join(componentsDir, rel), "utf8");
      assert.ok(content.includes("<BrandPageHeader"), `${rel} must render unified BrandPageHeader`);
    }

    for (const rel of slipCardPages) {
      const content = fs.readFileSync(path.join(componentsDir, rel), "utf8");
      assert.ok(
        content.includes("SLIP_ARTICLE") || content.includes("LEDGER_ARTICLE"),
        `${rel} must use SLIP_ARTICLE or LEDGER_ARTICLE card shell`
      );
      assert.ok(content.includes("<TicketPerforationDivider"), `${rel} must render TicketPerforationDivider below header`);
    }
  });

  it("prohibits deprecated Setlist Archive brand titles in live source, manifest, and active docs", () => {
    const repoRoot = path.resolve(import.meta.dirname, "../../..");
    const siteRoot = path.resolve(import.meta.dirname, "../..");
    const deprecatedTerms = [
      "Setlist 檔案庫",
      "Setlist Archive",
      "セットリスト図鑑",
      "셋리스트 아카이브",
      "Higedan Setlist Archive",
    ];
    const targets = [
      path.join(siteRoot, "index.html"),
      path.join(siteRoot, "public/manifest.webmanifest"),
      path.join(siteRoot, "src/components/layout/ArchiveHeader.jsx"),
      path.join(siteRoot, "src/lib/locales/zh-TW.js"),
      path.join(siteRoot, "src/lib/locales/en.js"),
      path.join(siteRoot, "src/lib/locales/ja.js"),
      path.join(siteRoot, "src/lib/locales/ko.js"),
      path.join(repoRoot, "CONTEXT.md"),
      path.join(repoRoot, "README.md"),
      path.join(repoRoot, "DESIGN.md"),
      path.join(repoRoot, "docs/adr/README.md"),
    ];

    const violations = [];
    for (const file of targets) {
      const content = fs.readFileSync(file, "utf8");
      for (const term of deprecatedTerms) {
        if (content.includes(term)) {
          violations.push(`${path.relative(repoRoot, file).replace(/\\/g, "/")} -> ${term}`);
        }
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Deprecated brand titles must not reappear; use "Official髭男dism LIVE ARCHIVE":\n${violations.join("\n")}`
    );
  });

  it("keeps index.html pre-hydration shell in sync with style.css paper tokens, notebook grid, and sticky topbar", () => {
    const siteRoot = path.resolve(import.meta.dirname, "../..");
    const indexHtml = fs.readFileSync(path.join(siteRoot, "index.html"), "utf8");
    const styleCss = fs.readFileSync(path.join(siteRoot, "src/style.css"), "utf8");

    const lightPaperMatch = styleCss.match(/@theme\s*\{[\s\S]*?--color-paper:\s*(#[0-9a-fA-F]{6})/);
    const darkPaperMatch = styleCss.match(/html\[data-theme="dark"\]\s*\{[\s\S]*?--color-paper:\s*(#[0-9a-fA-F]{6})/);
    assert.ok(lightPaperMatch, "style.css must define light --color-paper");
    assert.ok(darkPaperMatch, "style.css must define dark --color-paper");

    const inlineStyleMatch = indexHtml.match(/<style>([\s\S]*?)<\/style>/);
    assert.ok(inlineStyleMatch, "index.html must include an inline <style> block for pre-hydration shell");
    const inlineCss = inlineStyleMatch[1];

    assert.ok(
      inlineCss.includes(lightPaperMatch[1]),
      `index.html inline <style> must use light --color-paper (${lightPaperMatch[1]}) so body is never white before CSS loads`
    );
    assert.ok(
      inlineCss.includes(darkPaperMatch[1]),
      `index.html inline <style> must use dark --color-paper (${darkPaperMatch[1]})`
    );
    assert.ok(inlineCss.includes(".notebook-grid"), "index.html inline <style> must define .notebook-grid");
    assert.ok(inlineCss.includes(".pre-load-topbar"), "index.html inline <style> must define .pre-load-topbar");
    assert.ok(indexHtml.includes('class="pre-load-topbar"'), "index.html must render .pre-load-topbar");
    assert.ok(indexHtml.includes('data-testid="initial-loading-slip"'), "index.html must render initial-loading-slip");
  });

  it("prohibits undefined custom @theme color tokens in component classes", () => {
    const siteRoot = path.resolve(import.meta.dirname, "../..");
    const styleCss = fs.readFileSync(path.join(siteRoot, "src/style.css"), "utf8");
    const themeBlockMatch = styleCss.match(/@theme\s*\{([\s\S]*?)\}/);
    assert.ok(themeBlockMatch, "style.css must contain @theme block");

    const definedColors = new Set();
    for (const m of themeBlockMatch[1].matchAll(/--color-([a-zA-Z0-9-]+)\s*:/g)) {
      definedColors.add(m[1]);
    }

    const bannedUndefinedTokens = ["paper-light", "paper-dark", "request-bg", "coral", "accent"];
    for (const token of bannedUndefinedTokens) {
      assert.ok(!definedColors.has(token), `expected ${token} not to be in @theme`);
    }

    const componentsDir = path.join(siteRoot, "src/components");
    const violations = [];
    const tokenRe = new RegExp(`\\b(?:bg|text|border)-(?:${bannedUndefinedTokens.join("|")})(?=[\\s"'\\/\`])`, "g");
    for (const entry of fs.readdirSync(componentsDir, { recursive: true })) {
      const rel = String(entry).replace(/\\/g, "/");
      if (!/\.(jsx|js)$/.test(rel)) continue;
      const src = fs.readFileSync(path.join(componentsDir, entry), "utf8");
      const matches = src.match(tokenRe);
      if (matches) {
        violations.push(`${rel}: ${[...new Set(matches)].join(", ")}`);
      }
    }
    assert.deepEqual(violations, [], `Undefined @theme color classes found: ${violations.join("; ")}`);
  });
});
