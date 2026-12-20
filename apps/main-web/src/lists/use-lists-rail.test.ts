// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { loadListCounts } from "./load-list-counts.js";
import { useListsRail } from "./use-lists-rail.js";

vi.mock("./load-list-counts.js", () => ({ loadListCounts: vi.fn() }));

const counts = { all: 3, general: 2, shopping: 1, personal: 2, families: [], trash: 1 };

describe("useListsRail", () => {
  beforeEach(() => {
    vi.mocked(loadListCounts).mockReset();
  });

  it("loads the counts and reports ready", async () => {
    vi.mocked(loadListCounts).mockResolvedValue(counts);

    const { result } = renderHook(() => useListsRail());

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.counts).toEqual(counts);
  });

  it("reports failed and loads again on retry", async () => {
    vi.mocked(loadListCounts).mockRejectedValueOnce(new Error("offline"));
    const { result } = renderHook(() => useListsRail());
    await waitFor(() => expect(result.current.status).toBe("failed"));
    vi.mocked(loadListCounts).mockResolvedValueOnce(counts);

    await result.current.retry();

    await waitFor(() => expect(result.current.status).toBe("ready"));
  });
});
