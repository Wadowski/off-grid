// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { webListsClient } from "../../api/web-api-client.js";
import { listFamilyMembers } from "../../families/list-family-members.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import { useListAssignees } from "./use-list-assignees.js";

vi.mock("../../api/web-api-client.js", () => ({ webListsClient: { listListShares: vi.fn() } }));
vi.mock("../../families/list-family-members.js", () => ({ listFamilyMembers: vi.fn() }));

const sharesOf = (names: string[]) =>
  ({
    shares: names.map((name) => ({
      sharedWithUserId: name.toLowerCase(),
      sharedWithDisplayName: name,
    })),
  }) as never;

describe("useListAssignees", () => {
  beforeEach(() => {
    vi.mocked(webListsClient.listListShares).mockReset().mockResolvedValue(sharesOf([]));
    vi.mocked(listFamilyMembers)
      .mockReset()
      .mockResolvedValue([{ userId: "ben", displayName: "Ben" }] as never);
  });

  it("offers the family members of a family list that has no shares", async () => {
    const { result } = renderHook(() => useListAssignees("l1", "f1"));

    await waitFor(() => expect(result.current).toEqual([{ value: "ben", label: "Ben" }]));
    expect(listFamilyMembers).toHaveBeenCalledWith("f1");
  });

  it("asks for no family members on a personal list", async () => {
    vi.mocked(webListsClient.listListShares).mockResolvedValue(sharesOf(["Cara"]));

    const { result } = renderHook(() => useListAssignees("l1", null));

    await waitFor(() => expect(result.current).toEqual([{ value: "cara", label: "Cara" }]));
    expect(listFamilyMembers).not.toHaveBeenCalled();
  });

  it("keeps the share recipients when the family members cannot be loaded", async () => {
    vi.mocked(listFamilyMembers).mockRejectedValue(new TypeError("offline"));
    vi.mocked(webListsClient.listListShares).mockResolvedValue(sharesOf(["Cara"]));

    const { result } = renderHook(() => useListAssignees("l1", "f1"));

    await waitFor(() => expect(result.current).toEqual([{ value: "cara", label: "Cara" }]));
  });

  it("loads again when the lists change", async () => {
    const { result } = renderHook(() => useListAssignees("l1", null));
    await waitFor(() => expect(webListsClient.listListShares).toHaveBeenCalledTimes(1));
    vi.mocked(webListsClient.listListShares).mockResolvedValue(sharesOf(["Cara"]));

    act(() => notifyListsChanged());

    await waitFor(() => expect(result.current).toEqual([{ value: "cara", label: "Cara" }]));
  });
});
