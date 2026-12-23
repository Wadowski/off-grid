// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  CreateFolderRequest,
  CreateUploadRequest,
  MoveFileRequest,
  RenameFileRequest,
} from "@offgrid/contracts";
import {
  driveListSchema,
  fileDetailsSchema,
  fileListSchema,
  fileSchema,
  fileSearchResultSchema,
  fileVersionListSchema,
  filesRoutes,
  contentTicketSchema,
  moveFileResultSchema,
  uploadLimitSchema,
  uploadSchema,
} from "@offgrid/contracts";
import { fillRoute } from "./fill-route.js";
import { uploadFileRequest } from "./upload-file-request.js";
import { withFileSearchQuery } from "./with-file-search-query.js";
import { withListQuery } from "./with-list-query.js";
import type {
  ApiClient,
  ByteBody,
  FileContentOptions,
  FileListOptions,
  FileSearchOptions,
  TrashListOptions,
  UploadFileInput,
  UploadFileVersionInput,
} from "./types.js";

export const createFilesClient = (client: ApiClient) => ({
  uploadFile: (driveId: string, input: UploadFileInput) =>
    uploadFileRequest(client, driveId, input),

  getUploadLimit: async () =>
    uploadLimitSchema.parse(await client.request("GET", filesRoutes.uploadLimit)),

  listDrives: async (signal?: AbortSignal) =>
    driveListSchema.parse(
      await client.request("GET", filesRoutes.drives, undefined, undefined, signal),
    ).drives,

  listDriveChildren: async (driveId: string, options: FileListOptions = {}) =>
    fileListSchema.parse(
      await client.request(
        "GET",
        withListQuery(fillRoute(filesRoutes.driveChildren, { id: driveId }), options),
      ),
    ),

  searchFiles: async (options: FileSearchOptions, signal?: AbortSignal) =>
    fileSearchResultSchema.parse(
      await client.request(
        "GET",
        withFileSearchQuery(filesRoutes.fileSearch, options),
        undefined,
        undefined,
        signal,
      ),
    ),

  listDriveTrash: async (driveId: string, options: TrashListOptions = {}) =>
    fileListSchema.parse(
      await client.request(
        "GET",
        withListQuery(fillRoute(filesRoutes.driveTrash, { id: driveId }), options),
      ),
    ),

  emptyDriveTrash: async (driveId: string): Promise<void> => {
    await client.request("DELETE", fillRoute(filesRoutes.driveTrash, { id: driveId }));
  },

  createFolder: async (driveId: string, input: CreateFolderRequest) =>
    fileSchema.parse(
      await client.request("POST", fillRoute(filesRoutes.driveFolders, { id: driveId }), input),
    ),

  getFile: async (fileId: string) =>
    fileDetailsSchema.parse(
      await client.request("GET", fillRoute(filesRoutes.file, { id: fileId })),
    ),

  listFileChildren: async (fileId: string, options: FileListOptions = {}) =>
    fileListSchema.parse(
      await client.request(
        "GET",
        withListQuery(fillRoute(filesRoutes.fileChildren, { id: fileId }), options),
      ),
    ),

  renameFile: async (fileId: string, input: RenameFileRequest) =>
    fileSchema.parse(
      await client.request("PATCH", fillRoute(filesRoutes.file, { id: fileId }), input),
    ),

  purgeFile: async (fileId: string): Promise<void> => {
    await client.request("DELETE", fillRoute(filesRoutes.file, { id: fileId }));
  },

  moveFile: async (fileId: string, input: MoveFileRequest) =>
    moveFileResultSchema.parse(
      await client.request("POST", fillRoute(filesRoutes.fileMove, { id: fileId }), input),
    ),

  trashFile: async (fileId: string) =>
    fileSchema.parse(
      await client.request("POST", fillRoute(filesRoutes.fileTrash, { id: fileId })),
    ),

  restoreFile: async (fileId: string) =>
    fileSchema.parse(
      await client.request("POST", fillRoute(filesRoutes.fileRestore, { id: fileId })),
    ),

  listFileVersions: async (fileId: string) =>
    fileVersionListSchema.parse(
      await client.request("GET", fillRoute(filesRoutes.fileVersions, { id: fileId })),
    ).versions,

  uploadFileVersion: async (fileId: string, input: UploadFileVersionInput) =>
    fileSchema.parse(
      await client.uploadBytes(
        fillRoute(filesRoutes.fileVersions, { id: fileId }),
        input.file,
        input.file.type === "" ? {} : { "content-type": input.file.type },
        { onProgress: input.onProgress, signal: input.signal },
      ),
    ),

  deleteFileVersion: async (fileId: string, versionId: string): Promise<void> => {
    await client.request("DELETE", fillRoute(filesRoutes.fileVersion, { id: fileId, versionId }));
  },

  restoreFileVersion: async (fileId: string, versionId: string) =>
    fileSchema.parse(
      await client.request(
        "POST",
        fillRoute(filesRoutes.fileVersionRestore, { id: fileId, versionId }),
      ),
    ),

  createContentTicket: async (fileId: string, options: FileContentOptions) =>
    contentTicketSchema.parse(
      await client.request("POST", fillRoute(filesRoutes.fileContentTickets, { id: fileId }), {
        disposition: options.disposition,
        versionId: options.versionId,
      }),
    ),

  createSharedCoverTicket: async (fileId: string, signal?: AbortSignal) =>
    contentTicketSchema.parse(
      await client.request(
        "POST",
        fillRoute(filesRoutes.sharedCoverContentTickets, { id: fileId }),
        undefined,
        undefined,
        signal,
      ),
    ),

  contentTicketUrl: (ticket: string): string =>
    `${client.baseUrl}${fillRoute(filesRoutes.fileContentByTicket, { ticket })}`,

  createUpload: async (input: CreateUploadRequest) =>
    uploadSchema.parse(await client.request("POST", filesRoutes.uploads, input)),

  getUpload: async (uploadId: string) =>
    uploadSchema.parse(
      await client.request("GET", fillRoute(filesRoutes.upload, { id: uploadId })),
    ),

  uploadChunk: async (uploadId: string, offset: number, bytes: ByteBody) =>
    uploadSchema.parse(
      await client.requestBytes("PATCH", fillRoute(filesRoutes.upload, { id: uploadId }), bytes, {
        "Upload-Offset": String(offset),
      }),
    ),

  abortUpload: async (uploadId: string): Promise<void> => {
    await client.request("DELETE", fillRoute(filesRoutes.upload, { id: uploadId }));
  },
});
