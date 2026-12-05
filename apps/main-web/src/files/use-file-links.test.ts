// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "./files-api.js";
import { useFileLinks } from "./use-file-links.js";
import type { FileEntry, FileLink } from "./types.js";

const FILE_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileEntry["id"];
const LINK = { id: "link-1", title: "Dentist" } as unknown as FileLink;
const OTHER_LINK = { id: "link-2", title: "Plan" } as unknown as FileLink;

describe("useFileLinks", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads the links of the file once it is enabled", async () => {
    const list = vi.spyOn(filesApi, "listFileLinks").mockResolvedValue([LINK]);

    const { result } = renderHook(() => useFileLinks(FILE_ID, true));

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.links).toEqual([LINK]);
    expect(list).toHaveBeenCalledWith(FILE_ID);
  });

  it("does not fetch while disabled", () => {
    const list = vi.spyOn(filesApi, "listFileLinks").mockResolvedValue([]);

    const { result } = renderHook(() => useFileLinks(FILE_ID, false));

    expect(result.current.status).toBe("loading");
    expect(list).not.toHaveBeenCalled();
  });

  it("reports a failed load with its error text", async () => {
    vi.spyOn(filesApi, "listFileLinks").mockRejectedValue(new Error("offline"));

    const { result } = renderHook(() => useFileLinks(FILE_ID, true));

    await waitFor(() => expect(result.current.status).toBe("failed"));
    expect(result.current.errorTextId).toBe("files.errors.failed");
  });

  it("retries a failed load and shows the links on success", async () => {
    const list = vi
      .spyOn(filesApi, "listFileLinks")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce([LINK]);

    const { result } = renderHook(() => useFileLinks(FILE_ID, true));
    await waitFor(() => expect(result.current.status).toBe("failed"));

    await act(() => result.current.refresh());

    expect(list).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe("ready");
    expect(result.current.errorTextId).toBeNull();
  });

  it("refreshes quietly without showing the loading state", async () => {
    const list = vi
      .spyOn(filesApi, "listFileLinks")
      .mockResolvedValueOnce([LINK])
      .mockResolvedValueOnce([LINK, OTHER_LINK]);

    const { result } = renderHook(() => useFileLinks(FILE_ID, true));
    await waitFor(() => expect(result.current.status).toBe("ready"));

    await act(() => result.current.refreshQuietly());

    expect(list).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe("ready");
    expect(result.current.links).toEqual([LINK, OTHER_LINK]);
  });
});
