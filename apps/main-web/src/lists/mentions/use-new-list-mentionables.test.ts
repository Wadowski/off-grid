// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listFamilyMembers } from "../../families/list-family-members.js";
import { useNewListMentionables } from "./use-new-list-mentionables.js";

vi.mock("../../families/list-family-members.js", () => ({ listFamilyMembers: vi.fn() }));
vi.mock("../../session/use-session.js", () => ({
  useSession: () => ({ status: "signedIn", user: { id: "me" } }),
}));

const members = [
  { userId: "me", displayName: "Anna" },
  { userId: "ben", displayName: "Ben" },
  { userId: "nameless", displayName: null },
];

describe("useNewListMentionables", () => {
  beforeEach(() => {
    vi.mocked(listFamilyMembers).mockReset();
    vi.mocked(listFamilyMembers).mockResolvedValue(members as never);
  });

  it("offers nobody for a personal list", async () => {
    const { result } = renderHook(() => useNewListMentionables(null));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.people).toEqual([]);
    expect(listFamilyMembers).not.toHaveBeenCalled();
  });

  it("offers the other named members of the chosen family", async () => {
    const { result } = renderHook(() => useNewListMentionables("f1"));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.people).toEqual([{ userId: "ben", displayName: "Ben" }]);
    expect(listFamilyMembers).toHaveBeenCalledWith("f1");
  });

  it("changes the people when the space changes", async () => {
    const { result, rerender } = renderHook(
      ({ familyId }: { familyId: string | null }) => useNewListMentionables(familyId),
      { initialProps: { familyId: "f1" as string | null } },
    );
    await waitFor(() => expect(result.current.people).toHaveLength(1));

    rerender({ familyId: null });

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.people).toEqual([]);
  });
});
