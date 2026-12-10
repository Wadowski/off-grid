// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { afterEach, describe, expect, it, vi } from "vitest";
import { webCalendarClient, webFilesClient, webRelationsClient } from "../api/web-api-client.js";
import {
  deleteFileVersion,
  createFileLink,
  createFolder,
  emptyDriveTrash,
  getFile,
  getContentTicketUrl,
  listDriveChildren,
  listDriveTrash,
  listDrives,
  listFileChildren,
  listFileVersions,
  moveFile,
  purgeFile,
  restoreFile,
  restoreFileVersion,
  searchLinkableEvents,
  trashFile,
  uploadFile,
  uploadFileVersion,
} from "./files-api.js";
import type { Drive, FileDetails, FileEntry, FileListPage, FileVersion } from "./types.js";

const DRIVE_ID = "3a1b2c3d-4e5f-4a6b-8c7d-9e0f1a2b3c4d" as Drive["id"];
const FOLDER_ID = "7d8e9f0a-1b2c-4d3e-8f4a-5b6c7d8e9f0a" as FileEntry["id"];
const DRIVE: Drive = {
  id: DRIVE_ID,
  familyId: null,
  name: "Personal",
  createdAt: "2026-01-01T00:00:00.000Z",
} as Drive;
const PAGE: FileListPage = { items: [], breadcrumbs: [], nextCursor: null } as FileListPage;
const VERSION_ID = "8a9b0c1d-2e3f-4a5b-8c6d-7e8f9a0b1c2d" as FileVersion["id"];
const DETAILS: FileDetails = { file: {} as FileEntry, breadcrumbs: [] } as FileDetails;

afterEach(() => {
  vi.restoreAllMocks();
});

const EVENT_ID = "5c6d7e8f-9a0b-4c1d-8e2f-3a4b5c6d7e8f";
const FAMILY_ID = "9e0f1a2b-3c4d-4e5f-8a6b-7c8d9e0f1a2b" as NonNullable<Drive["familyId"]>;

describe("files API", () => {
  it("links the file to the event through the relations client with the family of the drive", async () => {
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({ id: "link-1" } as Awaited<
        ReturnType<typeof webRelationsClient.createCrossEntityLink>
      >);

    await createFileLink(FOLDER_ID, EVENT_ID as never, FAMILY_ID);

    expect(create).toHaveBeenCalledWith(
      {
        sourceType: "file",
        sourceId: FOLDER_ID,
        targetType: "calendar-event",
        targetId: EVENT_ID,
      },
      FAMILY_ID,
    );
  });

  it("links without a family for a personal drive", async () => {
    const create = vi
      .spyOn(webRelationsClient, "createCrossEntityLink")
      .mockResolvedValue({ id: "link-1" } as Awaited<
        ReturnType<typeof webRelationsClient.createCrossEntityLink>
      >);

    await createFileLink(FOLDER_ID, EVENT_ID as never, null);

    expect(create).toHaveBeenCalledWith(expect.anything(), undefined);
  });

  it("searches the visible events through the calendar client with its options", async () => {
    const page = { events: [], nextCursor: null };
    const search = vi.spyOn(webCalendarClient, "searchCalendarEvents").mockResolvedValue(page);

    await expect(searchLinkableEvents({ query: "den", limit: 25 })).resolves.toEqual(page);
    expect(search).toHaveBeenCalledWith({ query: "den", limit: 25 }, undefined);
  });

  it("creates a folder through the files client", async () => {
    const create = vi
      .spyOn(webFilesClient, "createFolder")
      .mockResolvedValue({ id: FOLDER_ID } as FileEntry);

    await expect(createFolder(DRIVE_ID, { parentId: null, name: "Holiday" })).resolves.toEqual({
      id: FOLDER_ID,
    });
    expect(create).toHaveBeenCalledWith(DRIVE_ID, { parentId: null, name: "Holiday" });
  });

  it("returns the drives the files client lists", async () => {
    const list = vi.spyOn(webFilesClient, "listDrives").mockResolvedValue([DRIVE]);

    await expect(listDrives()).resolves.toEqual([DRIVE]);
    expect(list).toHaveBeenCalledOnce();
  });

  it("passes the drive id and paging options to the files client", async () => {
    const children = vi.spyOn(webFilesClient, "listDriveChildren").mockResolvedValue(PAGE);

    await expect(listDriveChildren(DRIVE_ID, { cursor: "next", limit: 20 })).resolves.toBe(PAGE);
    expect(children).toHaveBeenCalledWith(DRIVE_ID, { cursor: "next", limit: 20 });
  });

  it("passes the folder id to the files client without paging options by default", async () => {
    const children = vi.spyOn(webFilesClient, "listFileChildren").mockResolvedValue(PAGE);

    await expect(listFileChildren(FOLDER_ID)).resolves.toBe(PAGE);
    expect(children).toHaveBeenCalledWith(FOLDER_ID, {});
  });

  it("moves the file through the files client with its target and returns the result", async () => {
    const result = { file: { id: FOLDER_ID } as FileEntry, crossOwnerNotice: false };
    const move = vi.spyOn(webFilesClient, "moveFile").mockResolvedValue(result);

    await expect(moveFile(FOLDER_ID, { driveId: DRIVE_ID, parentId: null })).resolves.toBe(result);
    expect(move).toHaveBeenCalledWith(FOLDER_ID, { driveId: DRIVE_ID, parentId: null });
  });

  it("moves the file to the trash through the files client and returns it", async () => {
    const trashed = { id: FOLDER_ID } as FileEntry;
    const trash = vi.spyOn(webFilesClient, "trashFile").mockResolvedValue(trashed);

    await expect(trashFile(FOLDER_ID)).resolves.toBe(trashed);
    expect(trash).toHaveBeenCalledWith(FOLDER_ID);
  });

  it("passes the drive id and paging options to the files client for the trash list", async () => {
    const trash = vi.spyOn(webFilesClient, "listDriveTrash").mockResolvedValue(PAGE);

    await expect(listDriveTrash(DRIVE_ID, { cursor: "next", limit: 200 })).resolves.toBe(PAGE);
    expect(trash).toHaveBeenCalledWith(DRIVE_ID, { cursor: "next", limit: 200 });
  });

  it("restores the file through the files client and returns it", async () => {
    const restored = { id: FOLDER_ID } as FileEntry;
    const restore = vi.spyOn(webFilesClient, "restoreFile").mockResolvedValue(restored);

    await expect(restoreFile(FOLDER_ID)).resolves.toBe(restored);
    expect(restore).toHaveBeenCalledWith(FOLDER_ID);
  });

  it("deletes the file for good through the files client", async () => {
    const purge = vi.spyOn(webFilesClient, "purgeFile").mockResolvedValue(undefined);

    await expect(purgeFile(FOLDER_ID)).resolves.toBeUndefined();
    expect(purge).toHaveBeenCalledWith(FOLDER_ID);
  });

  it("empties the trash of the drive through the files client", async () => {
    const empty = vi.spyOn(webFilesClient, "emptyDriveTrash").mockResolvedValue(undefined);

    await expect(emptyDriveTrash(DRIVE_ID)).resolves.toBeUndefined();
    expect(empty).toHaveBeenCalledWith(DRIVE_ID);
  });

  it("passes the file id to the files client and returns the details", async () => {
    const get = vi.spyOn(webFilesClient, "getFile").mockResolvedValue(DETAILS);

    await expect(getFile(FOLDER_ID)).resolves.toBe(DETAILS);
    expect(get).toHaveBeenCalledWith(FOLDER_ID);
  });

  it("uploads a file through the files client with its progress handler", async () => {
    const upload = vi.spyOn(webFilesClient, "uploadFile").mockResolvedValue({} as FileEntry);
    const file = new File(["hello"], "Holiday.txt");
    const onProgress = vi.fn();

    await uploadFile(DRIVE_ID, { file, parentId: FOLDER_ID, onProgress });

    expect(upload).toHaveBeenCalledWith(DRIVE_ID, { file, parentId: FOLDER_ID, onProgress });
  });
  it("lists the versions of a file through the files client", async () => {
    const versions = [{ id: VERSION_ID }] as FileVersion[];
    const list = vi.spyOn(webFilesClient, "listFileVersions").mockResolvedValue(versions);

    await expect(listFileVersions(FOLDER_ID)).resolves.toBe(versions);
    expect(list).toHaveBeenCalledWith(FOLDER_ID);
  });

  it("uploads a new version through the files client with its progress handler", async () => {
    const upload = vi.spyOn(webFilesClient, "uploadFileVersion").mockResolvedValue({} as FileEntry);
    const file = new File(["hello"], "Holiday.txt");
    const onProgress = vi.fn();

    await uploadFileVersion(FOLDER_ID, { file, onProgress });

    expect(upload).toHaveBeenCalledWith(FOLDER_ID, { file, onProgress });
  });

  it("restores a version through the files client", async () => {
    const restored = {} as FileEntry;
    const restore = vi.spyOn(webFilesClient, "restoreFileVersion").mockResolvedValue(restored);

    await expect(restoreFileVersion(FOLDER_ID, VERSION_ID)).resolves.toBe(restored);
    expect(restore).toHaveBeenCalledWith(FOLDER_ID, VERSION_ID);
  });

  it("deletes a version through the files client", async () => {
    const remove = vi.spyOn(webFilesClient, "deleteFileVersion").mockResolvedValue(undefined);

    await expect(deleteFileVersion(FOLDER_ID, VERSION_ID)).resolves.toBeUndefined();
    expect(remove).toHaveBeenCalledWith(FOLDER_ID, VERSION_ID);
  });

  it("creates a content ticket for the file and returns its one-time URL", async () => {
    const create = vi
      .spyOn(webFilesClient, "createContentTicket")
      .mockResolvedValue({ ticket: "t", expiresAt: "2026-12-01T00:01:00.000Z" });
    const urlOf = vi
      .spyOn(webFilesClient, "contentTicketUrl")
      .mockReturnValue("http://localhost/api/file-content/t");

    await expect(
      getContentTicketUrl(FOLDER_ID, { disposition: "attachment", versionId: VERSION_ID }),
    ).resolves.toBe("http://localhost/api/file-content/t");
    expect(create).toHaveBeenCalledWith(FOLDER_ID, {
      disposition: "attachment",
      versionId: VERSION_ID,
    });
    expect(urlOf).toHaveBeenCalledWith("t");
  });
});
