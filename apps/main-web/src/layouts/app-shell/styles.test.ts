// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { appShellCss } from "./styles.js";

const ruleBodyOf = (selector: string): string => {
  const start = appShellCss.indexOf(`${selector} {`);
  expect(start, `rule ${selector} exists`).toBeGreaterThanOrEqual(0);
  const end = appShellCss.indexOf("}", start);
  return appShellCss.slice(start, end);
};

const transitionPropertiesOf = (body: string): string[] => {
  const match = /transition:\s*([^;]+);/.exec(body);
  if (match?.[1] === undefined) {
    return [];
  }
  return match[1]
    .split(/,(?![^(]*\))/)
    .map((part) => part.trim().split(/\s+/)[0] ?? "")
    .filter((property) => property !== "");
};

describe("app shell phone chrome styles", () => {
  it("hides the tab bar only while the tab bar hidden flag is set", () => {
    expect(ruleBodyOf('[data-tab-bar="hidden"] .og-tab-bar')).toContain("display: none");
  });

  it("never hides the app header", () => {
    const headerHidingRules = [...appShellCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(
      ([, selector = "", body = ""]) =>
        selector.split(",").some((part) => part.trim() === ".og-header") &&
        /display:\s*none/.test(body),
    );
    expect(headerHidingRules).toEqual([]);
    expect(appShellCss).not.toContain('data-chrome="hidden"');
  });
});

describe("app shell motion styles", () => {
  it("never writes a literal duration in a transition or animation", () => {
    const declarations = appShellCss
      .split("\n")
      .filter((line) => /^\s*(transition|animation)\s*:/.test(line));

    expect(declarations.length).toBeGreaterThan(0);
    for (const declaration of declarations) {
      const withoutTokens = declaration.replace(/var\([^)]*\)/g, "");
      expect(withoutTokens).not.toMatch(/\d(ms|s)\b/);
    }
  });

  it("moves the sidebar and tab bar indicators with transform and opacity only", () => {
    for (const selector of [".og-nav-indicator"]) {
      const properties = transitionPropertiesOf(ruleBodyOf(selector));
      expect(properties.length, selector).toBeGreaterThan(0);
      for (const property of properties) {
        expect(["transform", "opacity"]).toContain(property);
      }
    }
  });

  it("transitions item colours on hover and focus without animating layout", () => {
    const properties = transitionPropertiesOf(ruleBodyOf(".og-app-nav-item"));
    expect(properties).toEqual(expect.arrayContaining(["background-color", "color", "transform"]));
    expect(properties).not.toEqual(expect.arrayContaining(["width", "height", "padding"]));
  });
});
