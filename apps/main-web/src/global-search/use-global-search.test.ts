// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SEARCH_DEBOUNCE_MS } from "./constants.js";
import type { RegisteredSearchSource, SearchSourcePage } from "./types.js";
import { useGlobalSearch } from "./use-global-search.js";

const pageWith = (title: string): SearchSourcePage => ({
  items: [
    {
      sourceId: "events",
      key: `events:${title}`,
      title,
      subtitle: null,
      iconKind: "event",
      target: { kind: "event", eventId: title },
    },
  ],
  hasMore: false,
});

const eventsSourceWith = (load: RegisteredSearchSource["load"]): RegisteredSearchSource => ({
  id: "events",
  labelTextId: "shell.search.groups.events",
  load,
  open: () => undefined,
});

const filesSourceFor = (load: RegisteredSearchSource["load"]): RegisteredSearchSource => ({
  id: "files",
  labelTextId: "shell.search.groups.files",
  load,
  open: () => undefined,
});

const settle = async (): Promise<void> => {
  await act(async () => {
    await Promise.resolve();
  });
};

describe("useGlobalSearch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("waits for the debounce before it searches", async () => {
    const load = vi.fn(async () => pageWith("Dentist visit"));
    const sources = [eventsSourceWith(load), filesSourceFor(async () => pageWith("f"))];
    const { result, rerender } = renderHook(
      ({ query }: { query: string }) => useGlobalSearch(query, sources),
      { initialProps: { query: "" } },
    );

    rerender({ query: "dentist" });
    expect(result.current.isPending).toBe(true);
    expect(load).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });
    await settle();

    expect(result.current.isPending).toBe(false);
    expect(load).toHaveBeenCalledTimes(1);
    expect(result.current.states.events.status).toBe("ready");
  });

  it("sends no search for a blank query", async () => {
    const load = vi.fn(async () => pageWith("x"));
    const sources = [eventsSourceWith(load)];
    renderHook(() => useGlobalSearch("   ", sources));

    await act(async () => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS * 2);
    });

    expect(load).not.toHaveBeenCalled();
  });

  it("aborts the previous request when the query changes", async () => {
    const signals: AbortSignal[] = [];
    const load = vi.fn((_query: string, signal: AbortSignal) => {
      signals.push(signal);
      return new Promise<SearchSourcePage>(() => undefined);
    });
    const sources = [eventsSourceWith(load)];
    const { rerender } = renderHook(
      ({ query }: { query: string }) => useGlobalSearch(query, sources),
      { initialProps: { query: "den" } },
    );
    await act(async () => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });

    rerender({ query: "dentist" });
    await act(async () => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });

    expect(signals[0]?.aborted).toBe(true);
    expect(signals[1]?.aborted).toBe(false);
  });

  it("marks a failing source as an error and retries only that source", async () => {
    let fail = true;
    const eventsLoad = vi.fn(async () => pageWith("Dentist visit"));
    const filesLoad = vi.fn(async () => {
      if (fail) {
        throw new Error("down");
      }
      return pageWith("dentist-invoice.pdf");
    });
    const sources = [eventsSourceWith(eventsLoad), filesSourceFor(filesLoad)];
    const { result } = renderHook(() => useGlobalSearch("dentist", sources));
    await act(async () => {
      vi.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });
    await settle();

    expect(result.current.states.files.status).toBe("error");
    expect(result.current.states.events.status).toBe("ready");

    fail = false;
    act(() => {
      result.current.retry("files");
    });
    await settle();

    expect(result.current.states.files.status).toBe("ready");
    expect(eventsLoad).toHaveBeenCalledTimes(1);
    expect(filesLoad).toHaveBeenCalledTimes(2);
  });
});
