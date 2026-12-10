// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { beforeEach, describe, expect, it, vi } from "vitest";
import { searchFiles } from "../../files/files-api.js";
import { searchFilesInBatches } from "./search-files-in-batches.js";

vi.mock("../../files/files-api.js", () => ({
  searchFiles: vi.fn(),
}));

const hitOf = (id: string) => ({
  id,
  driveId: "drive",
  name: `${id}.pdf`,
  isFolder: false as const,
  mimeType: "application/pdf",
  size: 1,
  updatedAt: "2026-12-01T10:00:00.000Z",
});

const driveIds = Array.from({ length: 11 }, (_drive, index) => `drive-${index}`);

describe("searchFilesInBatches", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("sends at most ten drive ids per request and merges the pages", async () => {
    vi.mocked(searchFiles)
      .mockResolvedValueOnce({ items: [hitOf("first")], nextCursor: null } as never)
      .mockResolvedValueOnce({ items: [hitOf("second")], nextCursor: null } as never);
    const signal = new AbortController().signal;

    const result = await searchFilesInBatches("dentist", driveIds, signal);

    expect(searchFiles).toHaveBeenCalledTimes(2);
    expect(vi.mocked(searchFiles).mock.calls[0]?.[0]).toMatchObject({
      q: "dentist",
      includeFolders: true,
      driveId: driveIds.slice(0, 10),
    });
    expect(result.items.map((hit) => hit.id)).toEqual(["first", "second"]);
    expect(result.hasMore).toBe(false);
  });

  it("reports a next page when any batch has one", async () => {
    vi.mocked(searchFiles)
      .mockResolvedValueOnce({ items: [hitOf("first")], nextCursor: "more" } as never)
      .mockResolvedValueOnce({ items: [], nextCursor: null } as never);

    const result = await searchFilesInBatches("dentist", driveIds, new AbortController().signal);

    expect(result.hasMore).toBe(true);
  });

  it("fails the whole source when one batch fails", async () => {
    vi.mocked(searchFiles)
      .mockResolvedValueOnce({ items: [], nextCursor: null } as never)
      .mockRejectedValueOnce(new Error("down"));

    await expect(
      searchFilesInBatches("dentist", driveIds, new AbortController().signal),
    ).rejects.toThrow("down");
  });
});
