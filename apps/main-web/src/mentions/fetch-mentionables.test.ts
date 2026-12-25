// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it, vi } from "vitest";
import { fetchMentionables } from "./fetch-mentionables.js";

const BEN = { userId: "ben", displayName: "Ben" };

describe("fetchMentionables", () => {
  it("returns the people of the audience as ready", async () => {
    await expect(fetchMentionables(vi.fn().mockResolvedValue([BEN]))).resolves.toEqual({
      status: "ready",
      people: [BEN],
    });
  });

  it("gives an empty list as failed when the request is refused", async () => {
    await expect(fetchMentionables(vi.fn().mockRejectedValue(new Error("403")))).resolves.toEqual({
      status: "failed",
      people: [],
    });
  });
});
