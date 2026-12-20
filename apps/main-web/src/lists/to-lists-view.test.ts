// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { isKnownListsView } from "./is-known-lists-view.js";
import { toListsView } from "./to-lists-view.js";

describe("toListsView", () => {
  it.each(["all", "general", "shopping", "personal", "trash"])("knows the %s view", (view) => {
    expect(toListsView(view)).toEqual({ kind: view });
  });

  it("reads a family and a sharer from the view", () => {
    expect(toListsView("family-f1")).toEqual({ kind: "family", id: "f1" });
    expect(toListsView("shared-u1")).toEqual({ kind: "shared", id: "u1" });
  });

  it("refuses an unknown view and a prefix without an id", () => {
    expect(toListsView("archive")).toBeNull();
    expect(toListsView("family-")).toBeNull();
  });
});

describe("isKnownListsView", () => {
  it("accepts a family of the person and refuses another family", () => {
    expect(isKnownListsView("family-f1", ["f1"])).toBe(true);
    expect(isKnownListsView("family-f2", ["f1"])).toBe(false);
  });

  it("accepts a fixed view and refuses an unknown view", () => {
    expect(isKnownListsView("trash", [])).toBe(true);
    expect(isKnownListsView("nope", [])).toBe(false);
  });
});
