// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { SEARCH_ERROR_TEXT_IDS, SEARCH_FAILED_TEXT_IDS, SEARCH_TAB_TEXT_IDS } from "./constants.js";
import { SEARCH_SOURCES } from "./search-sources.js";

describe("SEARCH_SOURCES", () => {
  it("registers each source id once", () => {
    const ids = SEARCH_SOURCES.map((source) => source.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("registers events, notes, files and lists in that group order", () => {
    expect(SEARCH_SOURCES.map((source) => source.id)).toEqual([
      "events",
      "notes",
      "files",
      "lists",
    ]);
  });

  it.each(SEARCH_SOURCES.map((source) => [source.id]))(
    "has a tab, error and failure text for the %s source",
    (sourceId) => {
      expect(SEARCH_TAB_TEXT_IDS).toHaveProperty(sourceId);
      expect(SEARCH_ERROR_TEXT_IDS).toHaveProperty(sourceId);
      expect(SEARCH_FAILED_TEXT_IDS).toHaveProperty(sourceId);
    },
  );
});
