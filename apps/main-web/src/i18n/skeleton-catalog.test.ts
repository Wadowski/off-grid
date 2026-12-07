// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { en } from "./catalogs/en.js";

describe("skeleton message catalog", () => {
  it("resolves the loading label to a non-empty string", () => {
    expect(en.skeleton.loading).toEqual(expect.any(String));
    expect(en.skeleton.loading.length).toBeGreaterThan(0);
  });
});
