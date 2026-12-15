// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { cssVar } from "./css-var.js";
import { tokens } from "./tokens.js";
import { tokensStylesheet } from "./tokens-stylesheet.js";
import type { ColorPair } from "../test/types.js";

const relativeLuminance = (hex: string): number => {
  const [red, green, blue] = [1, 3, 5].map((offset) => {
    const channel = Number.parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (red ?? 0) + 0.7152 * (green ?? 0) + 0.0722 * (blue ?? 0);
};

const contrastRatio = (foreground: string, background: string): number => {
  const [lighter, darker] = [relativeLuminance(foreground), relativeLuminance(background)].sort(
    (first, second) => second - first,
  );
  return (lighter + 0.05) / (darker + 0.05);
};

const textPairs: ColorPair[] = [
  ["fg", "bg"],
  ["fg", "surface"],
  ["fg", "surface-2"],
  ["muted", "bg"],
  ["muted", "surface"],
  ["accent-fg", "accent"],
  ["dark-chip-fg", "dark-chip"],
  ["good", "bg"],
  ["warn", "bg"],
  ["danger", "bg"],
];

const FILE_KINDS = [
  "folder",
  "image",
  "document",
  "spreadsheet",
  "pdf",
  "archive",
  "audio",
  "video",
  "generic",
] as const;

const fileKindPairs: ColorPair[] = FILE_KINDS.flatMap((kind): ColorPair[] => [
  [`file-${kind}`, `file-${kind}-soft`],
  [`file-${kind}`, "surface"],
  [`file-${kind}`, "surface-2"],
  ["bg", `file-${kind}`],
]);

const nonTextPairs: ColorPair[] = [
  ["muted", "bg"],
  ["accent", "bg"],
];

describe("tokens", () => {
  for (const themeName of ["light", "dark"] as const) {
    const theme = tokens.color[themeName];

    it(`meets WCAG 2.2 AA text contrast in the ${themeName} theme`, () => {
      for (const [foreground, background] of textPairs) {
        expect(contrastRatio(theme[foreground], theme[background])).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`meets WCAG 2.2 AA text contrast for every file kind in the ${themeName} theme`, () => {
      for (const [foreground, background] of fileKindPairs) {
        expect(contrastRatio(theme[foreground], theme[background])).toBeGreaterThanOrEqual(4.5);
      }
    });

    it(`meets WCAG 2.2 AA non-text contrast in the ${themeName} theme`, () => {
      for (const [foreground, background] of nonTextPairs) {
        expect(contrastRatio(theme[foreground], theme[background])).toBeGreaterThanOrEqual(3);
      }
    });
  }

  it("declares every colour in the light and dark themes as a CSS variable", () => {
    for (const [name, value] of Object.entries(tokens.color.light)) {
      expect(tokensStylesheet).toContain(
        `--og-color-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}: ${value};`,
      );
    }
    for (const value of Object.values(tokens.color.dark)) {
      expect(tokensStylesheet).toContain(value);
    }
  });

  it("switches colours for dark mode by preference and by explicit data-theme", () => {
    expect(tokensStylesheet).toContain(
      '@media (prefers-color-scheme: dark) { :root:not([data-theme="light"])',
    );
    expect(tokensStylesheet).toContain(':root[data-theme="dark"] {');
  });

  it("exposes spacing, typography, radius and elevation as CSS variables", () => {
    expect(tokensStylesheet).toContain("--og-space-4: 1rem;");
    expect(tokensStylesheet).toContain("--og-font-size-body-md: 13px;");
    expect(tokensStylesheet).toContain("--og-radius-md: 0.5rem;");
    expect(tokensStylesheet).toContain("--og-elevation-1:");
  });

  it("lays an open phone sheet out as a column with a fixed handle and a body that can shrink", () => {
    expect(tokensStylesheet).toContain(
      "dialog.og-dialog-sheet[open] { transform: translateY(0); display: flex; flex-direction: column; }",
    );
    expect(tokensStylesheet).toContain(
      ".og-dialog-sheet > .og-dialog-sheet-handle { flex: none; }",
    );
    expect(tokensStylesheet).toContain(
      ".og-dialog-sheet > :not(.og-dialog-sheet-handle) { min-height: 0; }",
    );
  });

  it("gives every focusable element a visible focus ring", () => {
    expect(tokensStylesheet).toContain(".og-focusable:focus-visible");
    expect(tokensStylesheet).toContain(
      `outline: ${cssVar("focus-ring-width")} solid ${cssVar("color-accent")};`,
    );
  });

  it("defines four motion durations and three motion easings", () => {
    expect(tokens.motion.duration).toEqual({
      instant: "75ms",
      fast: "150ms",
      base: "200ms",
      slow: "300ms",
    });
    expect(tokens.motion.ease).toEqual({
      standard: "ease-in-out",
      enter: "cubic-bezier(0, 0, 0.2, 1)",
      exit: "cubic-bezier(0.4, 0, 1, 1)",
    });
  });

  it("animates list items, list rows and cross-fades from motion tokens, with no literal durations", () => {
    const listMotionRules = tokensStylesheet
      .split("\n")
      .filter(
        (rule) =>
          /og-(list-item|list-row|cross-fade)/.test(rule) && /transition|animation/.test(rule),
      );

    expect(listMotionRules.length).toBeGreaterThan(0);
    for (const rule of listMotionRules) {
      expect(rule).toContain("var(--og-motion-");
      expect(rule).not.toMatch(/\d(\.\d+)?m?s\b/);
    }
  });

  it("holds a skeleton on screen for at least 150ms, read by the web app as a timing rule", () => {
    expect(tokens.motion.skeletonDelay).toBe("150ms");
  });

  it("declares motion tokens as CSS variables in the shared :root block", () => {
    const sharedRootBlock = tokensStylesheet.slice(
      0,
      tokensStylesheet.indexOf("@media (prefers-color-scheme: dark)"),
    );

    expect(sharedRootBlock).toContain("--og-motion-duration-instant: 75ms;");
    expect(sharedRootBlock).toContain("--og-motion-duration-fast: 150ms;");
    expect(sharedRootBlock).toContain("--og-motion-duration-base: 200ms;");
    expect(sharedRootBlock).toContain("--og-motion-duration-slow: 300ms;");
    expect(sharedRootBlock).toContain("--og-motion-ease-standard: ease-in-out;");
    expect(sharedRootBlock).toContain("--og-motion-ease-enter: cubic-bezier(0, 0, 0.2, 1);");
    expect(sharedRootBlock).toContain("--og-motion-ease-exit: cubic-bezier(0.4, 0, 1, 1);");
  });

  it("collapses every motion duration and caps transitions and loops under reduced motion", () => {
    expect(tokensStylesheet).toContain(
      "@media (prefers-reduced-motion: reduce) { :root { --og-motion-duration-instant: 0.01ms; --og-motion-duration-fast: 0.01ms; --og-motion-duration-base: 0.01ms; --og-motion-duration-slow: 0.01ms; }",
    );
    expect(tokensStylesheet).toContain(
      "*, *::before, *::after { animation-duration: var(--og-motion-duration-instant) !important; transition-duration: var(--og-motion-duration-instant) !important; animation-iteration-count: 1 !important; scroll-behavior: auto; }",
    );
    expect(tokensStylesheet.split("@media (prefers-reduced-motion: reduce)")).toHaveLength(2);
  });

  it("lays dialog sheets out only inside the phone media query, with the slide read from motion tokens", () => {
    const phoneQuery = tokensStylesheet.indexOf("@media (max-width: 639px)");
    const sheetRule = tokensStylesheet.indexOf("dialog.og-dialog-sheet {");
    expect(phoneQuery).toBeGreaterThan(-1);
    expect(sheetRule).toBeGreaterThan(phoneQuery);
    expect(tokensStylesheet.slice(sheetRule)).toContain(
      "transform var(--og-motion-duration-slow) var(--og-motion-ease-exit)",
    );
  });

  it("makes a full-height sheet fill the viewport inside the phone media query only", () => {
    const phoneQuery = tokensStylesheet.indexOf("@media (max-width: 639px)");
    const fullSheetRule = tokensStylesheet.indexOf(
      "dialog.og-dialog-sheet.og-dialog-sheet-full { height: calc(100dvh - 2.5rem); max-height: none; }",
    );
    expect(fullSheetRule).toBeGreaterThan(phoneQuery);
    expect(tokensStylesheet.slice(fullSheetRule).split("}")[0]).not.toMatch(/\d+m?s\b/);
  });

  it("drives the switch, progress fill and skeleton pulse from motion tokens", () => {
    expect(tokensStylesheet).toContain(
      "transition: background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard);",
    );
    expect(tokensStylesheet).toContain(
      "transition: transform var(--og-motion-duration-fast) var(--og-motion-ease-standard);",
    );
    expect(tokensStylesheet).toContain(
      ".og-progress-fill { transition: width var(--og-motion-duration-fast) var(--og-motion-ease-standard), background-color var(--og-motion-duration-fast) var(--og-motion-ease-standard); }",
    );
    expect(tokensStylesheet).toContain(
      ".og-pulse { animation: og-pulse var(--og-motion-duration-slow) var(--og-motion-ease-standard) infinite; }",
    );
    expect(tokensStylesheet).not.toContain("--og-motion-duration-pulse");
  });

  it("animates only the main area on route changes, from the motion tokens", () => {
    expect(tokensStylesheet).toContain(
      'html[data-route-motion="fade"]::view-transition-old(og-main) { animation: og-route-fade-out var(--og-motion-duration-base) var(--og-motion-ease-standard) both; }',
    );
    expect(tokensStylesheet).toContain(
      'html[data-route-motion="slide-forward"]::view-transition-new(og-main) { animation: og-route-slide-in-from-right var(--og-motion-duration-slow) var(--og-motion-ease-enter) both; }',
    );
    expect(tokensStylesheet).toContain(
      'html[data-route-motion="slide-back"]::view-transition-old(og-main) { animation: og-route-slide-out-to-right var(--og-motion-duration-slow) var(--og-motion-ease-exit) both; }',
    );
    expect(tokensStylesheet).toContain(
      "::view-transition-group(root), ::view-transition-old(root), ::view-transition-new(root), ::view-transition-group(og-main), ::view-transition-old(og-main), ::view-transition-new(og-main) { animation: none; }",
    );
  });

  it("animates only the named view body on view switches and date steps", () => {
    expect(tokensStylesheet).toContain(
      'html[data-route-motion="view-fade"]::view-transition-new(og-view) { animation: og-route-fade-in var(--og-motion-duration-base) var(--og-motion-ease-standard) both; }',
    );
    expect(tokensStylesheet).toContain(
      'html[data-route-motion="date-next"]::view-transition-old(og-view) { animation: og-route-slide-out-to-left var(--og-motion-duration-base) var(--og-motion-ease-exit) both; }',
    );
    expect(tokensStylesheet).toContain(
      'html[data-route-motion="date-previous"]::view-transition-new(og-view) { animation: og-route-slide-in-from-left var(--og-motion-duration-base) var(--og-motion-ease-enter) both; }',
    );
    expect(tokensStylesheet).toContain("::view-transition-group(og-view) { animation: none; }");
  });

  it("moves the segmented control thumb with transform and the base token", () => {
    expect(tokensStylesheet).toContain(
      "transform: translateX(calc(var(--og-segment-index) * (100% + var(--og-space-1))));",
    );
    expect(tokensStylesheet).toContain(
      "transition: transform var(--og-motion-duration-base) var(--og-motion-ease-standard); }",
    );
  });

  it("caps view transition animations under reduced motion inside the reduced-motion block", () => {
    const reducedMotionBlock = tokensStylesheet.slice(
      tokensStylesheet.indexOf("@media (prefers-reduced-motion: reduce)"),
    );
    expect(reducedMotionBlock).toContain(
      "::view-transition-group(*), ::view-transition-old(*), ::view-transition-new(*) { animation-duration: var(--og-motion-duration-instant) !important; }",
    );
  });

  it("keeps literal durations out of transition and animation declarations", () => {
    const motionDeclarations = tokensStylesheet.match(/(?:transition|animation)[^;{}]*/g) ?? [];
    const literalDurations = motionDeclarations.filter((declaration) =>
      /\b\d*\.?\d+m?s\b/.test(declaration),
    );

    expect(literalDurations).toEqual([]);
  });

  it("animates dialogs in and out with the slow motion token, behind a feature query", () => {
    expect(tokensStylesheet).toContain("@supports (transition-behavior: allow-discrete)");
    expect(tokensStylesheet).toContain(
      "@starting-style { dialog[open] { opacity: 0; transform: scale(0.96); } }",
    );
    expect(tokensStylesheet).toContain(
      "transition: opacity var(--og-motion-duration-slow) var(--og-motion-ease-exit)",
    );
    expect(tokensStylesheet).toContain("display var(--og-motion-duration-slow) allow-discrete");
    expect(tokensStylesheet).toContain("transition-timing-function: var(--og-motion-ease-enter)");
  });

  it("fades and scales menus in and out from the side they open on, with the base motion token", () => {
    expect(tokensStylesheet).toContain(
      ".og-menu-panel { opacity: 0; transform: scale(0.96); transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit), overlay var(--og-motion-duration-base) allow-discrete, display var(--og-motion-duration-base) allow-discrete; }",
    );
    expect(tokensStylesheet).toContain(
      ".og-menu-panel:popover-open { opacity: 1; transform: scale(1); transition-timing-function: var(--og-motion-ease-enter); }",
    );
    expect(tokensStylesheet).toContain(
      "@starting-style { .og-menu-panel:popover-open { opacity: 0; transform: scale(0.96); } }",
    );
    expect(tokensStylesheet).toContain(
      '.og-menu-panel[data-placement="below"] { transform-origin: top right; }',
    );
    expect(tokensStylesheet).toContain(
      '.og-menu-panel[data-placement="above"] { transform-origin: bottom right; }',
    );
  });

  it("enters floating panels with the base motion token and exits them with the exit easing", () => {
    expect(tokensStylesheet).toContain(
      ".og-floating-panel { transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit), border-radius var(--og-motion-duration-base) var(--og-motion-ease-standard); }",
    );
    expect(tokensStylesheet).toContain(
      '.og-floating-panel[data-state="open"] { animation: og-floating-panel-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }',
    );
    expect(tokensStylesheet).toContain(
      '.og-floating-panel[data-state="closed"] { opacity: 0; transform: scale(0.96); }',
    );
  });

  it("slides toasts in and out with the base motion token and the enter and exit easings", () => {
    expect(tokensStylesheet).toContain(
      ".og-toast { transition: opacity var(--og-motion-duration-base) var(--og-motion-ease-exit), transform var(--og-motion-duration-base) var(--og-motion-ease-exit); }",
    );
    expect(tokensStylesheet).toContain(
      '.og-toast[data-state="open"] { animation: og-toast-in var(--og-motion-duration-base) var(--og-motion-ease-enter); }',
    );
    expect(tokensStylesheet).toContain(
      '.og-toast[data-state="closed"] { opacity: 0; transform: translateY(var(--og-toast-slide)); }',
    );
  });

  it("fades the backdrop of open dialogs in light, dark-by-preference and dark-by-attribute", () => {
    expect(tokensStylesheet).toContain(
      ".og-dialog-glossy[open]::backdrop { background: color-mix(in srgb, var(--og-color-fg) 15%, transparent); backdrop-filter: blur(4px); }",
    );
    expect(tokensStylesheet).toContain(
      `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) .og-dialog-glossy[open]::backdrop`,
    );
    expect(tokensStylesheet).toContain(
      `:root[data-theme="dark"] .og-dialog-glossy[open]::backdrop`,
    );
    expect(tokensStylesheet).toContain("@keyframes og-dialog-backdrop-in");
  });

  it("drives button, checkbox, radio, field, chip and chevron motion from motion tokens and keyframes", () => {
    const controlRules = tokensStylesheet
      .split("\n")
      .filter((line) =>
        /og-(button|checkbox|radio|chip|segmented-option|select-chevron|multi-select|text-field-shake|tag)/.test(
          line,
        ),
      );

    expect(controlRules.length).toBeGreaterThan(0);
    for (const rule of controlRules.filter((line) => /transition|animation/.test(line))) {
      expect(rule).toMatch(/var\(--og-motion-/);
    }
    expect(tokensStylesheet).toContain("@keyframes og-shake");
    expect(tokensStylesheet).toContain("@keyframes og-button-spin");
    expect(tokensStylesheet).toContain("@keyframes og-header-bell-badge-fade");
    expect(tokensStylesheet.split("@media (prefers-reduced-motion: reduce)")).toHaveLength(2);
  });
});

describe("page column size", () => {
  it("sets the shared content column to 40rem", () => {
    expect(tokens.size.pageColumn).toBe("40rem");
  });

  it("reads the upload queue motion rules only from motion tokens", () => {
    const uploadRules = tokensStylesheet.split("\n").filter((line) => line.includes("og-upload-"));

    expect(uploadRules.length).toBeGreaterThan(0);
    for (const rule of uploadRules) {
      expect(rule).not.toMatch(/\d(\.\d+)?m?s\b/);
    }
  });
});
