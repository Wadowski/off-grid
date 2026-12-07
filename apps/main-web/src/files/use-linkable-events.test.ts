// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "./files-api.js";
import type { LinkableEvent } from "./types.js";
import { useLinkableEvents } from "./use-linkable-events.js";

const event = (id: string) => ({ id, title: `Event ${id}` }) as unknown as LinkableEvent;
const page = (ids: string[], nextCursor: string | null = null) => ({
  events: ids.map(event),
  nextCursor,
});

describe("useLinkableEvents", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("loads the first page of events", async () => {
    const search = vi.spyOn(filesApi, "searchLinkableEvents").mockResolvedValue(page(["a", "b"]));

    const { result } = renderHook(() => useLinkableEvents(""));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.events.map((item) => item.id)).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(false);
    expect(search).toHaveBeenCalledWith({ query: "", limit: 25 });
  });

  it("reports a failed load and retries it", async () => {
    const search = vi
      .spyOn(filesApi, "searchLinkableEvents")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(page(["a"]));

    const { result } = renderHook(() => useLinkableEvents(""));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    await act(() => result.current.retry());

    expect(result.current.status).toBe("ready");
    expect(search).toHaveBeenCalledTimes(2);
  });

  it("appends the next page for the cursor and stops when there is none", async () => {
    const search = vi
      .spyOn(filesApi, "searchLinkableEvents")
      .mockResolvedValueOnce(page(["a"], "cursor-1"))
      .mockResolvedValueOnce(page(["b"]));

    const { result } = renderHook(() => useLinkableEvents(""));
    await waitFor(() => expect(result.current.hasMore).toBe(true));

    await act(() => result.current.loadMore());

    expect(result.current.events.map((item) => item.id)).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(false);
    expect(search).toHaveBeenLastCalledWith({ query: "", limit: 25, cursor: "cursor-1" });
  });

  it("keeps the loaded events when the next page fails", async () => {
    vi.spyOn(filesApi, "searchLinkableEvents")
      .mockResolvedValueOnce(page(["a"], "cursor-1"))
      .mockRejectedValueOnce(new Error("offline"));

    const { result } = renderHook(() => useLinkableEvents(""));
    await waitFor(() => expect(result.current.hasMore).toBe(true));

    await act(() => result.current.loadMore());

    expect(result.current.status).toBe("ready");
    expect(result.current.events.map((item) => item.id)).toEqual(["a"]);
    expect(result.current.isLoadingMore).toBe(false);
    expect(result.current.loadMoreFailed).toBe(true);
    expect(result.current.hasMore).toBe(true);
  });

  it("loads the failed next page again and clears the failure", async () => {
    vi.spyOn(filesApi, "searchLinkableEvents")
      .mockResolvedValueOnce(page(["a"], "cursor-1"))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(page(["b"]));
    const { result } = renderHook(() => useLinkableEvents(""));
    await waitFor(() => expect(result.current.hasMore).toBe(true));
    await act(() => result.current.loadMore());

    await act(() => result.current.loadMore());

    expect(result.current.loadMoreFailed).toBe(false);
    expect(result.current.events.map((item) => item.id)).toEqual(["a", "b"]);
  });

  it("searches with the trimmed text once typing pauses", async () => {
    const search = vi.spyOn(filesApi, "searchLinkableEvents").mockResolvedValue(page([]));
    const { rerender } = renderHook(({ text }) => useLinkableEvents(text), {
      initialProps: { text: "" },
    });
    await waitFor(() => expect(search).toHaveBeenCalledTimes(1));

    rerender({ text: " den " });

    await waitFor(() => expect(search).toHaveBeenLastCalledWith({ query: "den", limit: 25 }));
    expect(search).toHaveBeenCalledTimes(2);
  });

  it("ignores a response that arrives after a newer search", async () => {
    let resolveFirst: (value: ReturnType<typeof page>) => void = () => undefined;
    vi.spyOn(filesApi, "searchLinkableEvents")
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockResolvedValueOnce(page(["fresh"]));
    const { result, rerender } = renderHook(({ text }) => useLinkableEvents(text), {
      initialProps: { text: "" },
    });

    rerender({ text: "fresh" });
    await waitFor(() => expect(result.current.events.map((item) => item.id)).toEqual(["fresh"]));
    await act(async () => {
      resolveFirst(page(["stale"]));
      await Promise.resolve();
    });

    expect(result.current.events.map((item) => item.id)).toEqual(["fresh"]);
  });
});
