// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it } from "vitest";
import { saveScrollOf } from "./save-scroll-of.js";
import { savedScrollOf } from "./saved-scroll-of.js";

describe("savedScrollOf", () => {
  afterEach(() => {
    window.sessionStorage.clear();
  });

  it("returns the position saved for a history entry", () => {
    saveScrollOf("entry-a", 400);
    expect(savedScrollOf("entry-a")).toBe(400);
  });

  it("returns undefined for an entry with no saved position", () => {
    expect(savedScrollOf("unknown")).toBeUndefined();
  });

  it("ignores stored data that does not match the expected shape", () => {
    window.sessionStorage.setItem("og-route-scroll-positions", '{"entry-a":"oops"}');
    expect(savedScrollOf("entry-a")).toBeUndefined();
  });
});
