// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getContentTicketUrl } from "./files-api.js";
import type { RegularFileEntry } from "./types.js";
import { useFileContent } from "./use-file-content.js";

vi.mock("./files-api.js", () => ({ getContentTicketUrl: vi.fn() }));

const IMAGE = {
  id: "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a",
  name: "Beach.png",
  mimeType: "image/png",
} as RegularFileEntry;
const TICKET_URL = "http://localhost/api/file-content/ticket";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("useFileContent", () => {
  it("asks for an inline ticket and exposes its URL as the source with the kind", async () => {
    vi.mocked(getContentTicketUrl).mockResolvedValue(TICKET_URL);

    const { result } = renderHook(() => useFileContent(IMAGE));

    expect(result.current.state).toEqual({ status: "loading" });
    await waitFor(() =>
      expect(result.current.state).toEqual({ status: "ready", kind: "image", src: TICKET_URL }),
    );
    expect(getContentTicketUrl).toHaveBeenCalledWith(IMAGE.id, { disposition: "inline" });
  });

  it("does not request a ticket for a file whose type cannot be previewed", async () => {
    const page = { ...IMAGE, mimeType: "text/html" } as RegularFileEntry;

    const { result } = renderHook(() => useFileContent(page));

    await waitFor(() => expect(result.current.state).toEqual({ status: "unsupported" }));
    expect(getContentTicketUrl).not.toHaveBeenCalled();
  });

  it("reports the mapped error and asks for a new ticket on retry", async () => {
    vi.mocked(getContentTicketUrl).mockRejectedValueOnce(new ApiError(404, "NOT_FOUND", "gone"));
    const { result } = renderHook(() => useFileContent(IMAGE));
    await waitFor(() =>
      expect(result.current.state).toEqual({
        status: "failed",
        errorTextId: "files.errors.notFound",
      }),
    );

    vi.mocked(getContentTicketUrl).mockResolvedValueOnce(TICKET_URL);
    act(() => result.current.retry());

    await waitFor(() => expect(result.current.state.status).toBe("ready"));
    expect(getContentTicketUrl).toHaveBeenCalledTimes(2);
  });

  it("switches to failed when the image reports that it could not load", async () => {
    vi.mocked(getContentTicketUrl).mockResolvedValue(TICKET_URL);
    const { result } = renderHook(() => useFileContent(IMAGE));
    await waitFor(() => expect(result.current.state.status).toBe("ready"));

    act(() => result.current.reportFailure());

    expect(result.current.state).toEqual({ status: "failed", errorTextId: "files.errors.failed" });
  });

  it("ignores a ticket that arrives after unmount", async () => {
    let finish: (url: string) => void = () => undefined;
    vi.mocked(getContentTicketUrl).mockReturnValue(
      new Promise<string>((resolve) => (finish = resolve)),
    );
    const { result, unmount } = renderHook(() => useFileContent(IMAGE));

    unmount();
    await act(async () => finish(TICKET_URL));

    expect(result.current.state).toEqual({ status: "loading" });
  });
});
