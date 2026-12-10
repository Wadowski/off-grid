// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  CalendarEventSearchOptions,
  FileContentOptions,
  FileSearchOptions,
  UploadFileInput,
  UploadFileVersionInput,
} from "@offgrid/api-client";
import type { CreateFolderRequest, MoveFileRequest, RenameFileRequest } from "@offgrid/contracts";
import { webCalendarClient, webFilesClient, webRelationsClient } from "../api/web-api-client.js";
import type {
  Drive,
  FileDetails,
  FileEntry,
  FileListOptions,
  FileLink,
  FileListPage,
  FileVersion,
  LinkableEvent,
  MoveFileResult,
  TrashListOptions,
} from "./types.js";

export const listDrives = (signal?: AbortSignal): Promise<readonly Drive[]> =>
  webFilesClient.listDrives(signal);

export const listDriveChildren = (
  driveId: Drive["id"],
  options: FileListOptions = {},
): Promise<FileListPage> => webFilesClient.listDriveChildren(driveId, options);

export const listFileChildren = (
  fileId: FileEntry["id"],
  options: FileListOptions = {},
): Promise<FileListPage> => webFilesClient.listFileChildren(fileId, options);

export const getFile = (fileId: FileEntry["id"]): Promise<FileDetails> =>
  webFilesClient.getFile(fileId);

export const listFileVersions = (fileId: FileEntry["id"]): Promise<readonly FileVersion[]> =>
  webFilesClient.listFileVersions(fileId);

export const listFileLinks = (fileId: FileEntry["id"]): Promise<readonly FileLink[]> =>
  webRelationsClient.listCrossEntityLinks("file", fileId);

export const createFileLink = (
  fileId: FileEntry["id"],
  eventId: LinkableEvent["id"],
  familyId: Drive["familyId"],
) =>
  webRelationsClient.createCrossEntityLink(
    { sourceType: "file", sourceId: fileId, targetType: "calendar-event", targetId: eventId },
    familyId ?? undefined,
  );

export const removeLink = (linkId: FileLink["id"], familyId: Drive["familyId"]): Promise<void> =>
  webRelationsClient.removeCrossEntityLink(linkId, familyId ?? undefined);

export const createEventFileLink = (
  eventId: LinkableEvent["id"],
  fileId: FileEntry["id"],
  familyId: Drive["familyId"],
) =>
  webRelationsClient.createCrossEntityLink(
    { sourceType: "calendar-event", sourceId: eventId, targetType: "file", targetId: fileId },
    familyId ?? undefined,
  );

export const searchLinkableEvents = (options: CalendarEventSearchOptions, signal?: AbortSignal) =>
  webCalendarClient.searchCalendarEvents(options, signal);

export const searchFiles = (options: FileSearchOptions, signal?: AbortSignal) =>
  webFilesClient.searchFiles(options, signal);

export const createFolder = (
  driveId: Drive["id"],
  input: CreateFolderRequest,
): Promise<FileEntry> => webFilesClient.createFolder(driveId, input);

export const moveFile = (
  fileId: FileEntry["id"],
  input: MoveFileRequest,
): Promise<MoveFileResult> => webFilesClient.moveFile(fileId, input);
export const renameFile = (fileId: FileEntry["id"], input: RenameFileRequest): Promise<FileEntry> =>
  webFilesClient.renameFile(fileId, input);

export const trashFile = (fileId: FileEntry["id"]): Promise<FileEntry> =>
  webFilesClient.trashFile(fileId);

export const listDriveTrash = (
  driveId: Drive["id"],
  options: TrashListOptions = {},
): Promise<FileListPage> => webFilesClient.listDriveTrash(driveId, options);

export const restoreFile = (fileId: FileEntry["id"]): Promise<FileEntry> =>
  webFilesClient.restoreFile(fileId);

export const purgeFile = (fileId: FileEntry["id"]): Promise<void> =>
  webFilesClient.purgeFile(fileId);

export const emptyDriveTrash = (driveId: Drive["id"]): Promise<void> =>
  webFilesClient.emptyDriveTrash(driveId);

export const uploadFile = (driveId: Drive["id"], input: UploadFileInput): Promise<FileEntry> =>
  webFilesClient.uploadFile(driveId, input);

export const uploadFileVersion = (
  fileId: FileEntry["id"],
  input: UploadFileVersionInput,
): Promise<FileEntry> => webFilesClient.uploadFileVersion(fileId, input);

export const restoreFileVersion = (
  fileId: FileEntry["id"],
  versionId: FileVersion["id"],
): Promise<FileEntry> => webFilesClient.restoreFileVersion(fileId, versionId);

export const deleteFileVersion = (
  fileId: FileEntry["id"],
  versionId: FileVersion["id"],
): Promise<void> => webFilesClient.deleteFileVersion(fileId, versionId);

export const getContentTicketUrl = async (
  fileId: FileEntry["id"],
  options: FileContentOptions,
): Promise<string> => {
  const { ticket } = await webFilesClient.createContentTicket(fileId, options);
  return webFilesClient.contentTicketUrl(ticket);
};
