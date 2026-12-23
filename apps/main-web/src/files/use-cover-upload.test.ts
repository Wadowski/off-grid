// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ApiError } from "@offgrid/api-client";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listDrives, uploadFile } from "./files-api.js";
import type { Drive, FileEntry } from "./types.js";
import { useCoverUpload } from "./use-cover-upload.js";

vi.mock("./files-api.js", () => ({ listDrives: vi.fn(), uploadFile: vi.fn() }));

const photo = new File(["x"], "pizza.jpg", { type: "image/jpeg" });
const entry = { id: "photo-1" } as unknown as FileEntry;
const drives = [{ id: "mine", familyId: null }] as unknown as Drive[];

const uploadedNames = () => vi.mocked(uploadFile).mock.calls.map(([, input]) => input.file.name);

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(listDrives).mockResolvedValue(drives);
});

describe("useCoverUpload", () => {
  it("stores the photo in the personal drive and returns its id", async () => {
    vi.mocked(uploadFile).mockResolvedValue(entry);
    const { result } = renderHook(() => useCoverUpload());

    let id: string | null = null;
    await act(async () => {
      id = await result.current.upload(photo);
    });

    expect(id).toBe("photo-1");
    expect(uploadFile).toHaveBeenCalledWith("mine", expect.anything());
  });

  it("tries the next free name when the name is taken", async () => {
    vi.mocked(uploadFile)
      .mockRejectedValueOnce(new ApiError(409, "NAME_TAKEN", "taken"))
      .mockResolvedValueOnce(entry);
    const { result } = renderHook(() => useCoverUpload());

    await act(() => result.current.upload(photo));

    expect(uploadedNames()).toEqual(["pizza.jpg", "pizza (2).jpg"]);
  });

  it("refuses a file that is not a supported image without uploading", async () => {
    const { result } = renderHook(() => useCoverUpload());

    await act(() => result.current.upload(new File(["x"], "a.pdf", { type: "application/pdf" })));

    expect(result.current.errorTextId).toBe("food.coverPhoto.unsupported");
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it("reports a failed upload", async () => {
    vi.mocked(uploadFile).mockRejectedValue(new Error("offline"));
    const { result } = renderHook(() => useCoverUpload());

    await act(() => result.current.upload(photo));

    expect(result.current.errorTextId).toBe("food.coverPhoto.uploadFailed");
    expect(result.current.uploading).toBe(false);
  });
});
