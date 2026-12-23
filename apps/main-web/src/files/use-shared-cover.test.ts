// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getSharedCoverUrl } from "./files-api.js";
import { useSharedCover } from "./use-shared-cover.js";

vi.mock("./files-api.js", () => ({ getSharedCoverUrl: vi.fn() }));

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a";
const COVER_URL = "http://localhost/api/file-content/ticket";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("useSharedCover", () => {
  it("asks for nothing when the meal has no cover", () => {
    const { result } = renderHook(() => useSharedCover(null));

    expect(result.current.state).toEqual({ status: "none" });
    expect(getSharedCoverUrl).not.toHaveBeenCalled();
  });

  it("exposes the URL of the shared cover", async () => {
    vi.mocked(getSharedCoverUrl).mockResolvedValue(COVER_URL);

    const { result } = renderHook(() => useSharedCover(FILE_ID));

    await waitFor(() => expect(result.current.state).toEqual({ status: "ready", src: COVER_URL }));
    expect(getSharedCoverUrl).toHaveBeenCalledWith(FILE_ID, expect.any(AbortSignal));
  });

  it("is unavailable when the cover is not shared", async () => {
    vi.mocked(getSharedCoverUrl).mockRejectedValue(new ApiError(404, "NOT_FOUND", "gone"));

    const { result } = renderHook(() => useSharedCover(FILE_ID));

    await waitFor(() => expect(result.current.state).toEqual({ status: "unavailable" }));
  });

  it("is unavailable when the image reports that it could not load", async () => {
    vi.mocked(getSharedCoverUrl).mockResolvedValue(COVER_URL);
    const { result } = renderHook(() => useSharedCover(FILE_ID));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    act(() => result.current.reportFailure());

    expect(result.current.state).toEqual({ status: "unavailable" });
  });
});
