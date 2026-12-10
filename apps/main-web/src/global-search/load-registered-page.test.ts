// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { loadRegisteredPage } from "./load-registered-page.js";
import type { SearchSource } from "./types.js";

describe("loadRegisteredPage", () => {
  it("maps every hit to a result item and keeps the next-page flag", async () => {
    const source: SearchSource<string> = {
      id: "events",
      labelTextId: "shell.search.groups.events",
      search: async () => ({ items: ["Dentist", "Dinner"], hasMore: false }),
      toResultItem: (raw) => ({
        sourceId: "events",
        key: `events:${raw}`,
        title: raw,
        subtitle: null,
        iconKind: "event",
        target: { kind: "event", eventId: raw },
      }),
      open: vi.fn(),
    };

    const page = await loadRegisteredPage(source, "d", new AbortController().signal);

    expect(page).toEqual({
      items: [
        expect.objectContaining({ title: "Dentist", key: "events:Dentist" }),
        expect.objectContaining({ title: "Dinner", key: "events:Dinner" }),
      ],
      hasMore: false,
    });
  });
});
