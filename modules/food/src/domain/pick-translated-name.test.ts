// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { pickTranslatedName } from "./pick-translated-name.js";

describe("pickTranslatedName", () => {
  const translations = [
    { locale: "en", name: "Milk" },
    { locale: "pl", name: "Mleko" },
  ];

  it("returns the name in the requested locale", () => {
    expect(pickTranslatedName(translations, "pl")).toBe("Mleko");
  });

  it("falls back to English when the requested locale is missing", () => {
    expect(pickTranslatedName([{ locale: "en", name: "Milk" }], "pl")).toBe("Milk");
  });
});
