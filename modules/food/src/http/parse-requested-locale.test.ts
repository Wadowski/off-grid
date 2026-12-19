// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { parseRequestedLocale } from "./parse-requested-locale.js";

describe("parseRequestedLocale", () => {
  it("picks a supported language from the Accept-Language header", () => {
    expect(parseRequestedLocale("pl-PL,pl;q=0.9,en;q=0.8")).toBe("pl");
  });

  it("falls back to English for missing or unsupported languages", () => {
    expect(parseRequestedLocale(undefined)).toBe("en");
    expect(parseRequestedLocale("de-DE,fr;q=0.8")).toBe("en");
  });
});
