// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NOTES_LIST_SORT_PREFERENCE_KEY } from "./constants.js";
import { readNotesListSortPreference } from "./read-notes-list-sort-preference.js";
import { writeNotesListSortPreference } from "./write-notes-list-sort-preference.js";

describe("notes list sort preference", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("defaults to updated when nothing is stored", () => {
    expect(readNotesListSortPreference()).toBe("updated");
  });

  it("reads back the stored sort", () => {
    writeNotesListSortPreference("title");
    expect(readNotesListSortPreference()).toBe("title");
  });

  it("falls back to updated for an invalid stored value", () => {
    window.localStorage.setItem(NOTES_LIST_SORT_PREFERENCE_KEY, JSON.stringify({ sort: "size" }));
    expect(readNotesListSortPreference()).toBe("updated");
  });

  it("falls back to updated when storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(readNotesListSortPreference()).toBe("updated");
  });

  it("does not throw when storage refuses the write", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("blocked");
    });
    expect(() => writeNotesListSortPreference("created")).not.toThrow();
  });
});
