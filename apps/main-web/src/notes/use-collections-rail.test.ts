// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadOwnerCollections } from "./load-owner-collections.js";
import { loadOwnerTags } from "./load-owner-tags.js";
import { useCollectionsRail } from "./use-collections-rail.js";

vi.mock("./load-owner-collections.js", () => ({ loadOwnerCollections: vi.fn() }));
vi.mock("./load-owner-tags.js", () => ({ loadOwnerTags: vi.fn() }));

const collections = (all: number) => ({
  folders: [],
  counts: { all, pinned: 0, archived: 0, todo: 0 },
  trashCount: 0,
});

describe("useCollectionsRail", () => {
  beforeEach(() => {
    vi.mocked(loadOwnerCollections).mockReset();
    vi.mocked(loadOwnerTags).mockReset();
    vi.mocked(loadOwnerTags).mockResolvedValue([]);
  });

  it("loads the personal owner and each family, then marks them ready", async () => {
    vi.mocked(loadOwnerCollections).mockResolvedValue(collections(4));
    const { result } = renderHook(() => useCollectionsRail(["family-1"], "personal"));
    await waitFor(() => expect(result.current.owners["family-1"]?.status).toBe("ready"));
    expect(result.current.owners.personal?.counts.all).toBe(4);
    expect(loadOwnerCollections).toHaveBeenCalledWith({ scope: "personal" }, true);
    expect(loadOwnerCollections).toHaveBeenCalledWith(
      { scope: "family", familyId: "family-1" },
      false,
    );
  });

  it("marks one owner failed while the others load", async () => {
    vi.mocked(loadOwnerCollections).mockImplementation(async (scope) => {
      if (scope.scope === "family") {
        throw new Error("down");
      }
      return collections(1);
    });
    const { result } = renderHook(() => useCollectionsRail(["family-1"], "personal"));
    await waitFor(() => expect(result.current.owners["family-1"]?.status).toBe("failed"));
    expect(result.current.owners.personal?.status).toBe("ready");
  });

  it("reloads an owner when refreshOwner is called", async () => {
    vi.mocked(loadOwnerCollections).mockResolvedValueOnce(collections(1));
    const { result } = renderHook(() => useCollectionsRail([], "personal"));
    await waitFor(() => expect(result.current.owners.personal?.status).toBe("ready"));
    vi.mocked(loadOwnerCollections).mockResolvedValueOnce(collections(2));
    await act(() => result.current.refreshOwner("personal"));
    expect(result.current.owners.personal?.counts.all).toBe(2);
  });

  it("loads the tags of the selected owner", async () => {
    vi.mocked(loadOwnerTags).mockResolvedValue([{ tag: "recipes", count: 2 }] as never);
    const { result } = renderHook(() => useCollectionsRail([], "personal"));
    await waitFor(() => expect(result.current.tags.status).toBe("ready"));
    expect(result.current.tags.tags).toEqual([{ tag: "recipes", count: 2 }]);
  });
});
