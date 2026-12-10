// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webNotesClient } from "../../api/web-api-client.js";
import type { ShareTargetPage } from "./types.js";
import { useShareTargets } from "./use-share-targets.js";

vi.mock("../../api/web-api-client.js", () => ({
  webNotesClient: { listNoteShareTargets: vi.fn() },
}));

const page = (userIds: string[], nextCursor: string | null = null) => ({
  users: userIds.map((userId) => ({ userId, displayName: userId })),
  nextCursor,
});

describe("useShareTargets", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("loads the first page and hides people already shared with", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets).mockResolvedValue(
      page(["ben", "cara"]) as never,
    );
    const { result } = renderHook(() => useShareTargets("family-1", ["ben"]));
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.targets.map((target) => target.userId)).toEqual(["cara"]);
  });

  it("appends the next page when loading more", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets)
      .mockResolvedValueOnce(page(["ben"], "next") as never)
      .mockResolvedValueOnce(page(["cara"]) as never);
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.nextCursor).toBe("next"));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.targets).toHaveLength(2));
    expect(result.current.nextCursor).toBeNull();
  });

  it("reports a failed search", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets).mockRejectedValue(new TypeError("offline"));
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.status).toBe("failed"));
  });

  it("drops a page loaded for a query that has since changed", async () => {
    const late = deferred<ShareTargetPage>();
    vi.mocked(webNotesClient.listNoteShareTargets)
      .mockResolvedValueOnce(page(["ben"], "next") as never)
      .mockReturnValueOnce(late.promise as never)
      .mockResolvedValueOnce(page(["dana"]) as never);
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.nextCursor).toBe("next"));
    act(() => result.current.loadMore());
    act(() => result.current.setQuery("dana"));
    await waitFor(() => expect(result.current.targets.map((t) => t.userId)).toEqual(["dana"]));
    await act(async () => late.resolve(page(["stale"]) as never));
    expect(result.current.targets.map((t) => t.userId)).toEqual(["dana"]);
  });

  it("clears loading for the current query when a load-more started before a query change settles", async () => {
    const stale = deferred<ShareTargetPage>();
    vi.mocked(webNotesClient.listNoteShareTargets)
      .mockResolvedValueOnce(page(["ben"], "next") as never)
      .mockReturnValueOnce(stale.promise as never)
      .mockResolvedValueOnce(page(["dana"], "after-dana") as never)
      .mockResolvedValueOnce(page(["erin"]) as never);
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.nextCursor).toBe("next"));
    act(() => result.current.loadMore());
    expect(result.current.loadingMore).toBe(true);
    act(() => result.current.setQuery("dana"));
    await waitFor(() => expect(result.current.nextCursor).toBe("after-dana"));
    expect(result.current.loadingMore).toBe(false);
    act(() => result.current.loadMore());
    await waitFor(() =>
      expect(result.current.targets.map((t) => t.userId)).toEqual(["dana", "erin"]),
    );
    expect(result.current.loadingMore).toBe(false);
    expect(result.current.nextCursor).toBeNull();
    await act(async () => stale.resolve(page(["stale"], "stale-next") as never));
    expect(result.current.loadingMore).toBe(false);
    expect(result.current.nextCursor).toBeNull();
    expect(result.current.targets.map((t) => t.userId)).toEqual(["dana", "erin"]);
  });

  it("never loads more with the cursor of a previous query", async () => {
    const late = deferred<ShareTargetPage>();
    vi.mocked(webNotesClient.listNoteShareTargets)
      .mockResolvedValueOnce(page(["ben"], "next") as never)
      .mockReturnValueOnce(late.promise as never);
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.nextCursor).toBe("next"));
    act(() => result.current.setQuery("dana"));
    await waitFor(() => expect(webNotesClient.listNoteShareTargets).toHaveBeenCalledTimes(2));
    expect(result.current.nextCursor).toBeNull();
    act(() => result.current.loadMore());
    expect(webNotesClient.listNoteShareTargets).toHaveBeenCalledTimes(2);
    expect(result.current.loadingMore).toBe(false);
  });

  it("keeps the loaded targets and flags a failed load-more for retry", async () => {
    vi.mocked(webNotesClient.listNoteShareTargets)
      .mockResolvedValueOnce(page(["ben"], "next") as never)
      .mockRejectedValueOnce(new TypeError("offline"))
      .mockResolvedValueOnce(page(["cara"]) as never);
    const { result } = renderHook(() => useShareTargets(undefined, []));
    await waitFor(() => expect(result.current.nextCursor).toBe("next"));
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.loadMoreFailed).toBe(true));
    expect(result.current.status).toBe("ready");
    expect(result.current.targets.map((t) => t.userId)).toEqual(["ben"]);
    expect(result.current.nextCursor).toBe("next");
    act(() => result.current.loadMore());
    await waitFor(() => expect(result.current.targets).toHaveLength(2));
    expect(result.current.loadMoreFailed).toBe(false);
  });
});

const deferred = <T>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((res) => {
    resolve = res;
  });
  return { promise, resolve };
};
