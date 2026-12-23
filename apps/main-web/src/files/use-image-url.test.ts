// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useImageUrl } from "./use-image-url.js";

const load = vi.fn<(fileId: string, signal?: AbortSignal) => Promise<string>>();

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a";
const COVER_URL = "http://localhost/api/file-content/ticket";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("useImageUrl", () => {
  it("asks for nothing when there is no file", () => {
    const { result } = renderHook(() => useImageUrl(null, load));

    expect(result.current.state).toEqual({ status: "none" });
    expect(load).not.toHaveBeenCalled();
  });

  it("exposes the URL of the file", async () => {
    load.mockResolvedValue(COVER_URL);

    const { result } = renderHook(() => useImageUrl(FILE_ID, load));

    await waitFor(() => expect(result.current.state).toEqual({ status: "ready", src: COVER_URL }));
    expect(load).toHaveBeenCalledWith(FILE_ID, expect.any(AbortSignal));
  });

  it("is unavailable when the file cannot be read", async () => {
    load.mockRejectedValue(new ApiError(404, "NOT_FOUND", "gone"));

    const { result } = renderHook(() => useImageUrl(FILE_ID, load));

    await waitFor(() => expect(result.current.state).toEqual({ status: "unavailable" }));
  });

  it("is unavailable when the image reports that it could not load", async () => {
    load.mockResolvedValue(COVER_URL);
    const { result } = renderHook(() => useImageUrl(FILE_ID, load));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    act(() => result.current.reportFailure());

    expect(result.current.state).toEqual({ status: "unavailable" });
  });
});
