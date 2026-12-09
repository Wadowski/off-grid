// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import * as filesApi from "./files-api.js";
import type { Drive, FileEntry, FileListItem, FileSearchHit } from "./types.js";
import { useLinkFilePicker } from "./use-link-file-picker.js";

const FOLDER_ID = "folder-1" as FileEntry["id"];

const personal = {
  id: "drive-personal",
  familyId: null,
  name: "Personal vault",
} as unknown as Drive;
const familyDrive = { id: "drive-family", familyId: "family-1", name: "Home" } as unknown as Drive;
const otherFamily = { id: "drive-other", familyId: "family-2", name: "Trips" } as unknown as Drive;
const FAMILY_ID = "family-1" as Drive["familyId"];

const folder = {
  id: "folder-1",
  driveId: "drive-family",
  name: "Taxes",
  isFolder: true,
  itemCount: 2,
  updatedAt: "2026-01-02T10:00:00.000Z",
} as unknown as FileListItem;

const plan = {
  id: "file-1",
  driveId: "drive-family",
  name: "Plan.pdf",
  isFolder: false,
  mimeType: "application/pdf",
  size: 2048,
  updatedAt: "2026-01-02T10:00:00.000Z",
} as unknown as FileListItem;

const hit = {
  id: "file-9",
  driveId: "drive-personal",
  name: "Receipt.pdf",
  isFolder: false,
  mimeType: "application/pdf",
  size: 10,
  updatedAt: "2026-01-02T10:00:00.000Z",
} as unknown as FileSearchHit;

const renderPicker = (eventFamilyId: Drive["familyId"], searchText = "") =>
  renderHook(({ text }) => useLinkFilePicker(eventFamilyId, text), {
    initialProps: { text: searchText },
  });

describe("useLinkFilePicker", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("lists only the drives the event may use at the top level", async () => {
    vi.spyOn(filesApi, "listDrives").mockResolvedValue([personal, familyDrive, otherFamily]);

    const { result } = renderPicker(FAMILY_ID);

    await waitFor(() => expect(result.current.status).toBe("ready"));
    expect(result.current.rows.map((row) => (row.kind === "drive" ? row.drive.id : ""))).toEqual([
      "drive-personal",
      "drive-family",
    ]);
  });

  it("opens a drive, lists its folders and files, and goes back to the drives", async () => {
    vi.spyOn(filesApi, "listDrives").mockResolvedValue([personal, familyDrive]);
    const children = vi
      .spyOn(filesApi, "listDriveChildren")
      .mockResolvedValue({ items: [folder, plan], nextCursor: null } as never);
    const { result } = renderPicker(null);
    await waitFor(() => expect(result.current.status).toBe("ready"));

    act(() => result.current.openDrive(familyDrive));

    await waitFor(() => expect(result.current.rows).toHaveLength(2));
    expect(children).toHaveBeenCalledWith("drive-family", expect.anything());
    expect(result.current.rows.map((row) => row.kind)).toEqual(["folder", "file"]);

    act(() => result.current.goBack());

    expect(result.current.location.drive).toBeNull();
    expect(result.current.rows.every((row) => row.kind === "drive")).toBe(true);
  });

  it("enters a folder and goes back one level at a time", async () => {
    vi.spyOn(filesApi, "listDrives").mockResolvedValue([familyDrive]);
    const children = vi
      .spyOn(filesApi, "listDriveChildren")
      .mockResolvedValue({ items: [], nextCursor: null } as never);
    const fileChildren = vi
      .spyOn(filesApi, "listFileChildren")
      .mockResolvedValue({ items: [], nextCursor: null } as never);
    const { result } = renderPicker(null);
    await waitFor(() => expect(result.current.status).toBe("ready"));
    act(() => result.current.openDrive(familyDrive));
    await waitFor(() => expect(children).toHaveBeenCalled());

    act(() => result.current.openFolder({ id: FOLDER_ID, name: "Taxes" }));

    await waitFor(() => expect(fileChildren).toHaveBeenCalledWith(FOLDER_ID, expect.anything()));
    expect(result.current.location.trail).toEqual([{ id: FOLDER_ID, name: "Taxes" }]);
    act(() => result.current.goBack());
    expect(result.current.location.drive).toEqual(familyDrive);
    expect(result.current.location.trail).toEqual([]);
  });

  it("searches the pickable drives only and captions hits with their drive name", async () => {
    vi.spyOn(filesApi, "listDrives").mockResolvedValue([personal, familyDrive, otherFamily]);
    const search = vi
      .spyOn(filesApi, "searchFiles")
      .mockResolvedValue({ items: [hit], nextCursor: null } as never);
    const { result } = renderPicker(FAMILY_ID, "rec");

    await waitFor(() => expect(result.current.rows).toHaveLength(1));
    expect(result.current.searching).toBe(true);
    expect(search).toHaveBeenCalledWith({
      q: "rec",
      driveId: ["drive-personal", "drive-family"],
      limit: 25,
    });
    expect(result.current.rows[0]).toMatchObject({
      kind: "file",
      id: "file-9",
      caption: "Personal vault",
    });
  });
});
