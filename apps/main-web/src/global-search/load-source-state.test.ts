// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { loadSourceState } from "./load-source-state.js";
import type { RegisteredSearchSource, SearchResultItem, SearchSourceState } from "./types.js";

const ITEM: SearchResultItem = {
  sourceId: "events",
  key: "events:1",
  title: "Dentist visit",
  subtitle: null,
  iconKind: "event",
  target: { kind: "event", eventId: "1" },
};

const sourceWith = (load: RegisteredSearchSource["load"]): RegisteredSearchSource => ({
  id: "events",
  labelTextId: "shell.search.groups.events",
  load,
  open: vi.fn(),
});

const collect = () => {
  const updates: SearchSourceState[] = [];
  const update = vi.fn((_sourceId: string, state: SearchSourceState) => {
    updates.push(state);
  });
  return { update, updates };
};

describe("loadSourceState", () => {
  it("marks the source loading, then ready with its items and next-page flag", async () => {
    const { update, updates } = collect();
    const source = sourceWith(async () => ({ items: [ITEM], hasMore: true }));

    await loadSourceState(source, "dentist", new AbortController().signal, update);

    expect(updates).toEqual([
      { status: "loading", items: [], hasMore: false },
      { status: "ready", items: [ITEM], hasMore: true },
    ]);
    expect(update).toHaveBeenLastCalledWith("events", expect.objectContaining({ status: "ready" }));
  });

  it("passes the query and the abort signal to the source", async () => {
    const load = vi.fn(async () => ({ items: [], hasMore: false }));
    const controller = new AbortController();

    await loadSourceState(sourceWith(load), "dentist", controller.signal, vi.fn());

    expect(load).toHaveBeenCalledWith("dentist", controller.signal);
  });

  it("marks the source as errored when loading throws", async () => {
    const { update, updates } = collect();
    const source = sourceWith(async () => {
      throw new Error("unavailable");
    });

    await loadSourceState(source, "dentist", new AbortController().signal, update);

    expect(updates.at(-1)).toEqual({ status: "error", items: [], hasMore: false });
  });

  it("writes nothing after the request is aborted when the source resolves", async () => {
    const { update, updates } = collect();
    const controller = new AbortController();
    const source = sourceWith(async () => {
      controller.abort();
      return { items: [ITEM], hasMore: false };
    });

    await loadSourceState(source, "dentist", controller.signal, update);

    expect(updates).toEqual([{ status: "loading", items: [], hasMore: false }]);
  });

  it("writes nothing after the request is aborted when the source throws", async () => {
    const { update, updates } = collect();
    const controller = new AbortController();
    const source = sourceWith(async () => {
      controller.abort();
      throw new Error("cancelled");
    });

    await loadSourceState(source, "dentist", controller.signal, update);

    expect(updates).toEqual([{ status: "loading", items: [], hasMore: false }]);
  });
});
