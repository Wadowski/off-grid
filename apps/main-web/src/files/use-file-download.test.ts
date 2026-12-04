// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { getContentTicketUrl } from "./files-api.js";
import { startNativeDownload } from "../downloads/start-native-download.js";
import type { RegularFileEntry } from "./types.js";
import { useFileDownload } from "./use-file-download.js";

vi.mock("./files-api.js", () => ({ getContentTicketUrl: vi.fn() }));
vi.mock("../downloads/start-native-download.js", () => ({ startNativeDownload: vi.fn() }));

const FILE = {
  id: "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a",
  name: "Notes.txt",
  mimeType: "text/plain",
} as RegularFileEntry;
const TICKET_URL = "http://localhost/api/file-content/ticket";

beforeEach(() => {
  vi.resetAllMocks();
});

describe("useFileDownload", () => {
  it("starts a native download from the ticket URL under the file name", async () => {
    vi.mocked(getContentTicketUrl).mockResolvedValue(TICKET_URL);
    const { result } = renderHook(() => useFileDownload(FILE));

    await act(() => result.current.download());

    expect(getContentTicketUrl).toHaveBeenCalledWith(FILE.id, { disposition: "attachment" });
    expect(startNativeDownload).toHaveBeenCalledWith(TICKET_URL, "Notes.txt");
    expect(result.current.status).toBe("idle");
  });

  it("is busy while the ticket is issued and ignores a second request", async () => {
    let finish: (url: string) => void = () => undefined;
    vi.mocked(getContentTicketUrl).mockReturnValue(
      new Promise<string>((resolve) => (finish = resolve)),
    );
    const { result } = renderHook(() => useFileDownload(FILE));

    act(() => void result.current.download());
    await waitFor(() => expect(result.current.status).toBe("downloading"));
    await act(() => result.current.download());
    await act(async () => finish(TICKET_URL));

    expect(getContentTicketUrl).toHaveBeenCalledOnce();
    expect(result.current.status).toBe("idle");
  });

  it("never holds the bytes: it creates no object URL", async () => {
    const createObjectUrl = vi.fn(() => "blob:unused");
    URL.createObjectURL = createObjectUrl;
    vi.mocked(getContentTicketUrl).mockResolvedValue(TICKET_URL);
    const { result } = renderHook(() => useFileDownload(FILE));

    await act(() => result.current.download());

    expect(createObjectUrl).not.toHaveBeenCalled();
  });

  it("reports the mapped error text id and allows a retry", async () => {
    vi.mocked(getContentTicketUrl).mockRejectedValueOnce(new ApiError(404, "NOT_FOUND", "gone"));
    const { result } = renderHook(() => useFileDownload(FILE));

    await act(() => result.current.download());

    expect(result.current.status).toBe("failed");
    expect(result.current.errorTextId).toBe("files.errors.notFound");
    expect(startNativeDownload).not.toHaveBeenCalled();

    vi.mocked(getContentTicketUrl).mockResolvedValueOnce(TICKET_URL);
    await act(() => result.current.download());

    expect(result.current.status).toBe("idle");
    expect(result.current.errorTextId).toBeNull();
  });
});
