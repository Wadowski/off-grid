// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { fetchNoteMentionables } from "./fetch-note-mentionables.js";

const BEN = { userId: "ben", displayName: "Ben" };

describe("fetchNoteMentionables", () => {
  it("returns the people of the audience as ready", async () => {
    const list = vi.fn().mockResolvedValue({ users: [BEN] });

    await expect(fetchNoteMentionables(list, "note-1", "family-1")).resolves.toEqual({
      status: "ready",
      people: [BEN],
    });
    expect(list).toHaveBeenCalledWith("note-1", "family-1");
  });

  it("gives an empty list as failed when the request is refused", async () => {
    const list = vi.fn().mockRejectedValue(new Error("403"));

    await expect(fetchNoteMentionables(list, "note-1", undefined)).resolves.toEqual({
      status: "failed",
      people: [],
    });
  });
});
