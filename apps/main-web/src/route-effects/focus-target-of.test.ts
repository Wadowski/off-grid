// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it } from "vitest";
import { focusTargetOf } from "./focus-target-of.js";

describe("focusTargetOf", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("returns the heading of the main area and makes it focusable", () => {
    document.body.innerHTML = "<main><h1>Calendar</h1></main>";
    const target = focusTargetOf(document);
    expect(target?.tagName).toBe("H1");
    expect(target?.tabIndex).toBe(-1);
  });

  it("returns the main area when it has no heading", () => {
    document.body.innerHTML = "<main><p>Text</p></main>";
    const target = focusTargetOf(document);
    expect(target?.tagName).toBe("MAIN");
    expect(target?.tabIndex).toBe(-1);
  });

  it("returns null when there is no main area", () => {
    document.body.innerHTML = "<div><h1>Outside</h1></div>";
    expect(focusTargetOf(document)).toBeNull();
  });
});
