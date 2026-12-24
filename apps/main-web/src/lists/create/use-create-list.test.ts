// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { useCreateList } from "./use-create-list.js";

vi.mock("../../api/web-api-client.js", () => ({ webListsClient: { createList: vi.fn() } }));

const INPUT = { title: "Groceries", listType: "shopping", familyId: null } as const;

describe("useCreateList", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.createList)
      .mockReset()
      .mockResolvedValue({ id: "l1" } as never);
  });

  it("creates a personal list without a family", async () => {
    const { result } = renderHook(() => useCreateList());

    await act(() => result.current.create(INPUT));

    expect(webListsClient.createList).toHaveBeenCalledWith(
      { scope: "personal", title: "Groceries", listType: "shopping" },
      undefined,
    );
  });

  it("creates a family list for the chosen family", async () => {
    const { result } = renderHook(() => useCreateList());

    await act(() => result.current.create({ ...INPUT, familyId: "f1" }));

    expect(webListsClient.createList).toHaveBeenCalledWith(
      { scope: "family", title: "Groceries", listType: "shopping" },
      "f1",
    );
  });

  it("reports a failure", async () => {
    vi.mocked(webListsClient.createList).mockRejectedValue(new TypeError("offline"));
    const { result } = renderHook(() => useCreateList());

    await act(() => result.current.create(INPUT));

    expect(result.current.status).toBe("failed");
  });
});
