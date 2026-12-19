// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { groupResults } from "./group-results.js";
import type { RegisteredSearchSource, SearchSourceStates } from "./types.js";

const sources: RegisteredSearchSource[] = [
  {
    id: "events",
    labelTextId: "shell.search.groups.events",
    load: async () => ({ items: [], hasMore: false }),
    open: () => undefined,
  },
  {
    id: "notes",
    labelTextId: "shell.search.groups.notes",
    load: async () => ({ items: [], hasMore: false }),
    open: () => undefined,
  },
  {
    id: "files",
    labelTextId: "shell.search.groups.files",
    load: async () => ({ items: [], hasMore: false }),
    open: () => undefined,
  },
];

const states: SearchSourceStates = {
  events: { status: "ready", items: [], hasMore: false },
  notes: { status: "loading", items: [], hasMore: false },
  files: { status: "error", items: [], hasMore: false },
  lists: { status: "idle", items: [], hasMore: false },
};

describe("groupResults", () => {
  it("gives each registered source one group in registry order, with its state", () => {
    expect(groupResults(sources, states)).toEqual([
      {
        sourceId: "events",
        labelTextId: "shell.search.groups.events",
        status: "ready",
        items: [],
        hasMore: false,
      },
      {
        sourceId: "notes",
        labelTextId: "shell.search.groups.notes",
        status: "loading",
        items: [],
        hasMore: false,
      },
      {
        sourceId: "files",
        labelTextId: "shell.search.groups.files",
        status: "error",
        items: [],
        hasMore: false,
      },
    ]);
  });
});
