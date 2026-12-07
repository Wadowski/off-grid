// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "./files-api.js";
import type { Drive, FileLink } from "./types.js";
import { useRemoveLink } from "./use-remove-link.js";

const LINK_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileLink["id"];
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;

describe("useRemoveLink", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("removes the link with the acting family and reports success", async () => {
    const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const { result } = renderHook(() => useRemoveLink(FAMILY_ID));

    let removed = false;
    await act(async () => {
      removed = await result.current.remove(LINK_ID);
    });

    expect(removed).toBe(true);
    expect(removeLink).toHaveBeenCalledWith(LINK_ID, FAMILY_ID);
    expect(result.current.status).toBe("idle");
    expect(result.current.errorTextId).toBeNull();
  });

  it("passes no family for a personal drive", async () => {
    const removeLink = vi.spyOn(filesApi, "removeLink").mockResolvedValue(undefined);
    const { result } = renderHook(() => useRemoveLink(null));

    await act(async () => {
      await result.current.remove(LINK_ID);
    });

    expect(removeLink).toHaveBeenCalledWith(LINK_ID, null);
  });

  it("counts a link that is already gone as removed", async () => {
    vi.spyOn(filesApi, "removeLink").mockRejectedValue(new ApiError(404, "NOT_FOUND", "gone"));
    const { result } = renderHook(() => useRemoveLink(FAMILY_ID));

    let removed = false;
    await act(async () => {
      removed = await result.current.remove(LINK_ID);
    });

    expect(removed).toBe(true);
    expect(result.current.status).toBe("idle");
    expect(result.current.errorTextId).toBeNull();
  });

  it("keeps a failed status and a fixed error text when the removal fails", async () => {
    vi.spyOn(filesApi, "removeLink").mockRejectedValue(new ApiError(500, "ERROR", "boom"));
    const { result } = renderHook(() => useRemoveLink(FAMILY_ID));

    let removed = true;
    await act(async () => {
      removed = await result.current.remove(LINK_ID);
    });

    expect(removed).toBe(false);
    expect(result.current.status).toBe("failed");
    expect(result.current.errorTextId).toBe("entityLinks.remove.errors.failed");
  });

  it("clears the error when the removal is tried again", async () => {
    const removeLink = vi
      .spyOn(filesApi, "removeLink")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(undefined);
    const { result } = renderHook(() => useRemoveLink(FAMILY_ID));

    await act(async () => {
      await result.current.remove(LINK_ID);
    });
    await act(async () => {
      await result.current.remove(LINK_ID);
    });

    expect(removeLink).toHaveBeenCalledTimes(2);
    expect(result.current.status).toBe("idle");
    expect(result.current.errorTextId).toBeNull();
  });

  it("ignores a second removal while the first is pending", async () => {
    let finish: () => void = () => undefined;
    const removeLink = vi.spyOn(filesApi, "removeLink").mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    const { result } = renderHook(() => useRemoveLink(FAMILY_ID));

    let first: Promise<boolean> = Promise.resolve(false);
    act(() => {
      first = result.current.remove(LINK_ID);
    });
    let second = true;
    await act(async () => {
      second = await result.current.remove(LINK_ID);
    });
    await act(async () => {
      finish();
      await first;
    });

    expect(second).toBe(false);
    expect(removeLink).toHaveBeenCalledTimes(1);
  });
});
