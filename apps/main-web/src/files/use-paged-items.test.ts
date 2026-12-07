// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { usePagedItems } from "./use-paged-items.js";

const page = (items: string[], nextCursor: string | null = null) => ({ items, nextCursor });

describe("usePagedItems", () => {
  it("loads the first page and reports whether more exist", async () => {
    const load = vi.fn().mockResolvedValue(page(["a", "b"], "next"));

    const { result } = renderHook(() => usePagedItems("key-1", load));

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.items).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(true);
    expect(load).toHaveBeenCalledWith(null);
  });

  it("appends the next page for the cursor", async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce(page(["a"], "next"))
      .mockResolvedValueOnce(page(["b"], null));
    const { result } = renderHook(() => usePagedItems("key-1", load));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(() => result.current.loadMore());

    expect(load).toHaveBeenLastCalledWith("next");
    expect(result.current.items).toEqual(["a", "b"]);
    expect(result.current.hasMore).toBe(false);
  });

  it("keeps the loaded items and reports its own failure when a later page fails", async () => {
    const load = vi
      .fn()
      .mockResolvedValueOnce(page(["a"], "next"))
      .mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => usePagedItems("key-1", load));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(() => result.current.loadMore());

    expect(result.current.loadMoreFailed).toBe(true);
    expect(result.current.status).toBe("ready");
    expect(result.current.items).toEqual(["a"]);
  });

  it("reports a failed first page and retries it", async () => {
    const load = vi
      .fn()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(page(["a"]));
    const { result } = renderHook(() => usePagedItems("key-1", load));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    await act(() => result.current.retry());

    expect(result.current.status).toBe("ready");
    expect(result.current.items).toEqual(["a"]);
  });

  it("starts over when the key changes and loads nothing without a key", async () => {
    const load = vi.fn().mockResolvedValue(page(["a"]));
    const { result, rerender } = renderHook(({ key }) => usePagedItems(key, load), {
      initialProps: { key: "key-1" as string | null },
    });
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ key: "key-2" });
    expect(result.current.status).toBe("loading");
    expect(result.current.items).toEqual([]);
    await waitFor(() => expect(result.current.status).toBe("ready"));

    rerender({ key: null });
    expect(result.current.status).toBe("ready");
    expect(result.current.items).toEqual([]);
    expect(load).toHaveBeenCalledTimes(2);
  });
});
