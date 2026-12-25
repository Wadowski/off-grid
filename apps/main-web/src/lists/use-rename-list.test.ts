// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../api/web-api-client.js";
import type { ListDetail } from "./items/types.js";
import { useRenameList } from "./use-rename-list.js";

vi.mock("../api/web-api-client.js", () => ({
  webListsClient: { updateList: vi.fn(), getList: vi.fn() },
}));

const list = { id: "l1", title: "Books", version: 1 } as ListDetail;

describe("useRenameList", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.updateList).mockReset();
    vi.mocked(webListsClient.getList).mockReset();
  });

  it("saves the title with the version of the list and applies the result", async () => {
    const renamed = { ...list, title: "Books to read", version: 2 };
    vi.mocked(webListsClient.updateList).mockResolvedValue(renamed);
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRenameList(list, onChanged));

    await act(async () => {
      expect(await result.current.rename("Books to read")).toBe(true);
    });

    expect(webListsClient.updateList).toHaveBeenCalledWith("l1", {
      title: "Books to read",
      expectedVersion: 1,
    });
    expect(onChanged).toHaveBeenCalledWith(renamed);
  });

  it("reloads the list and says so when it changed elsewhere", async () => {
    const latest = { ...list, title: "Novels", version: 3 };
    vi.mocked(webListsClient.updateList).mockRejectedValue(
      new ApiError(409, "VERSION_CONFLICT", "changed"),
    );
    vi.mocked(webListsClient.getList).mockResolvedValue(latest);
    const onChanged = vi.fn();
    const { result } = renderHook(() => useRenameList(list, onChanged));

    await act(async () => {
      expect(await result.current.rename("Books to read")).toBe(false);
    });

    expect(onChanged).toHaveBeenCalledWith(latest);
    expect(result.current.errorTextId).toBe("lists.rename.conflict");
  });

  it("reports any other failure", async () => {
    vi.mocked(webListsClient.updateList).mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useRenameList(list, vi.fn()));

    await act(async () => {
      await result.current.rename("Books to read");
    });

    expect(result.current.errorTextId).toBe("lists.rename.failed");
    expect(webListsClient.getList).not.toHaveBeenCalled();
  });
});
