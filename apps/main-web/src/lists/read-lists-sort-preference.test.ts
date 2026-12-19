// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LISTS_LIST_SORT_PREFERENCE_KEY } from "./constants.js";
import { readListsSortPreference } from "./read-lists-sort-preference.js";
import { writeListsSortPreference } from "./write-lists-sort-preference.js";

describe("lists list sort preference", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("defaults to updated when nothing is stored", () => {
    expect(readListsSortPreference()).toBe("updated");
  });

  it("reads back the stored sort", () => {
    writeListsSortPreference("title");
    expect(readListsSortPreference()).toBe("title");
  });

  it("falls back to updated for an invalid stored value", () => {
    window.localStorage.setItem(LISTS_LIST_SORT_PREFERENCE_KEY, JSON.stringify({ sort: "size" }));
    expect(readListsSortPreference()).toBe("updated");
  });

  it("falls back to updated when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readListsSortPreference()).toBe("updated");
  });

  it("does not throw when storage refuses the write", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => writeListsSortPreference("created")).not.toThrow();
  });
});
