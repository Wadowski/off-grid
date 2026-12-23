// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { booleanQueryParameter } from "./boolean-query-parameter.js";
import { contentTicketParamsSchema } from "./content-ticket-params-schema.js";
import { driveParamsSchema } from "./drive-params-schema.js";
import { fileIdSchema } from "./file-id-schema.js";
import { fileContentQuerySchema } from "./file-content-query-schema.js";
import { fileListQuerySchema } from "./file-list-query-schema.js";
import { fileSearchQuerySchema } from "./file-search-query-schema.js";
import { fileParamsSchema } from "./file-params-schema.js";
import { fileVersionParamsSchema } from "./file-version-params-schema.js";
import { uploadParamsSchema } from "./upload-params-schema.js";
import { FILE_NAME_HEADER, PARENT_ID_HEADER } from "./upload-headers.js";

const jsonContent = (schemaName: string) => ({
  "application/json": { schema: { $ref: `#/components/schemas/${schemaName}` } },
});

const binaryContent = {
  "application/octet-stream": { schema: { type: "string", format: "binary" } },
};

const errorResponse = (description: string) => ({
  description,
  content: jsonContent("ErrorResponse"),
});

const unauthenticated = errorResponse("UNAUTHENTICATED: the request has no signed-in person.");

const notFound = errorResponse(
  "NOT_FOUND: the drive, file or version does not exist or the person cannot see it. Hidden items are never reported as forbidden.",
);

const validationFailed = errorResponse(
  "VALIDATION_FAILED: a path parameter, query value or body does not match the request schema.",
);

const nameTaken = errorResponse(
  "NAME_TAKEN: another live entry in the same folder already has this name.",
);

const payloadTooLarge = errorResponse(
  "PAYLOAD_TOO_LARGE: the file is larger than the configured upload limit. Nothing is stored.",
);

const notTrashed = errorResponse("NOT_TRASHED: the file is not in the trash.");

const isFolder = errorResponse("IS_FOLDER: the target is a folder and has no content.");

const currentVersion = errorResponse(
  "CURRENT_VERSION: the version is the current version of its file, so it cannot be deleted.",
);

const driveIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(driveParamsSchema.shape.id),
};

const fileIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(fileParamsSchema.shape.id),
};

const fileVersionIdParameter = {
  name: "versionId",
  in: "path",
  required: true,
  schema: z.toJSONSchema(fileVersionParamsSchema.shape.versionId),
};

const contentDispositionParameter = {
  name: "disposition",
  in: "query",
  required: false,
  description:
    "attachment (the default) saves the file. inline asks the browser to show it, and is honoured only for png, jpeg, gif, webp and pdf; any other type is sent as an attachment.",
  schema: z.toJSONSchema(fileContentQuerySchema.shape.disposition),
};

const rangeHeaderParameter = {
  name: "Range",
  in: "header",
  required: false,
  description:
    "A single byte range: bytes=a-b, bytes=a- or bytes=-n. A malformed header, a unit other than bytes or several ranges are ignored and the whole file is sent.",
  schema: { type: "string" },
};

const cursorParameter = {
  name: "cursor",
  in: "query",
  required: false,
  schema: z.toJSONSchema(fileListQuerySchema.shape.cursor.unwrap()),
};

const limitParameter = {
  name: "limit",
  in: "query",
  required: false,
  schema: z.toJSONSchema(fileListQuerySchema.shape.limit),
};

const listQueryParameters = [
  cursorParameter,
  limitParameter,
  {
    name: "sort",
    in: "query",
    required: false,
    description: "The field the entries are ordered by. Folders always come first.",
    schema: z.toJSONSchema(fileListQuerySchema.shape.sort),
  },
  {
    name: "direction",
    in: "query",
    required: false,
    description: "The order of the sort field.",
    schema: z.toJSONSchema(fileListQuerySchema.shape.direction),
  },
];

const trashListQueryParameters = [cursorParameter, limitParameter];

const uploadIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(uploadParamsSchema.shape.id),
};

const uploadOffsetHeader = {
  name: "Upload-Offset",
  in: "header",
  required: true,
  description:
    "The byte offset at which the body starts. It must equal the offset the server reports.",
  schema: { type: "integer", minimum: 0 },
};

const uploadFileNameHeader = {
  name: FILE_NAME_HEADER,
  in: "header",
  required: true,
  description: "The name of the new file, percent-encoded (RFC 3986).",
  schema: { type: "string" },
};

const uploadParentIdHeader = {
  name: PARENT_ID_HEADER,
  in: "header",
  required: false,
  description: "The id of the folder that receives the file. Absent means the root of the drive.",
  schema: z.toJSONSchema(fileIdSchema),
};

const ticketParameter = {
  name: "ticket",
  in: "path",
  required: true,
  description: "The one-time link value from POST /files/{id}/content-tickets.",
  schema: z.toJSONSchema(contentTicketParamsSchema.shape.ticket),
};

const contentHeaders = {
  "Accept-Ranges": { description: "Always bytes.", schema: { type: "string" } },
  "Cache-Control": { description: "Always private, no-store.", schema: { type: "string" } },
  "Content-Disposition": {
    description:
      "attachment, or inline when the request asked for it and the type is safe to show. The file name is in filename (ASCII) and filename* (UTF-8, RFC 5987).",
    schema: { type: "string" },
  },
  "Content-Length": {
    description: "The number of bytes in the body.",
    schema: { type: "integer" },
  },
  "Content-Security-Policy": {
    description: "Sent only for an inline response.",
    schema: { type: "string" },
  },
  "X-Content-Type-Options": { description: "Always nosniff.", schema: { type: "string" } },
};

const partialContentHeaders = {
  ...contentHeaders,
  "Content-Range": {
    description: "The bytes in the body, as bytes start-end/size.",
    schema: { type: "string" },
  },
};

const rangeNotSatisfiableHeaders = {
  "Accept-Ranges": contentHeaders["Accept-Ranges"],
  "Content-Range": {
    description: "bytes */size, where size is the size of the file or version.",
    schema: { type: "string" },
  },
};

const downloadResponses = {
  "200": { description: "The whole file.", headers: contentHeaders, content: binaryContent },
  "206": {
    description: "The requested byte range, when the request sent a Range header.",
    headers: partialContentHeaders,
    content: binaryContent,
  },
  "400": errorResponse(
    "IS_FOLDER: the target is a folder and has no content. VALIDATION_FAILED: the id, the version id, the disposition or the query does not match the request schema.",
  ),
  "401": unauthenticated,
  "404": notFound,
  "416": {
    ...errorResponse(
      "RANGE_NOT_SATISFIABLE: the Range header asks for bytes outside the file or version.",
    ),
    headers: rangeNotSatisfiableHeaders,
  },
};

export const filesOpenApiPaths = {
  "/files/upload-limit": {
    get: {
      operationId: "getUploadLimit",
      summary: "Read the largest file the server accepts for one upload",
      responses: {
        "200": { description: "The upload limit in bytes.", content: jsonContent("UploadLimit") },
        "401": unauthenticated,
      },
    },
  },
  "/drives": {
    get: {
      operationId: "listDrives",
      summary: "List the drives the signed-in person can access",
      responses: {
        "200": { description: "The drives.", content: jsonContent("DriveList") },
        "401": unauthenticated,
      },
    },
  },
  "/drives/{id}/children": {
    get: {
      operationId: "listDriveChildren",
      summary: "List the entries at the root of a drive, folders first, then by name",
      parameters: [driveIdParameter, ...listQueryParameters],
      responses: {
        "200": { description: "One page of entries.", content: jsonContent("FileList") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/drives/{id}/folders": {
    post: {
      operationId: "createFolder",
      summary: "Create a folder at the root of a drive or inside a folder of the drive",
      parameters: [driveIdParameter],
      requestBody: { required: true, content: jsonContent("CreateFolderRequest") },
      responses: {
        "201": { description: "The created folder.", content: jsonContent("File") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
  },
  "/drives/{id}/files": {
    post: {
      operationId: "uploadFile",
      summary:
        "Upload a file as a new entry at the root of a drive or inside a folder of the drive",
      description:
        "The body is the file bytes as they are. The declared Content-Type is the media type of the file; without it the type comes from the file name extension, then application/octet-stream.",
      parameters: [driveIdParameter, uploadFileNameHeader, uploadParentIdHeader],
      requestBody: {
        required: true,
        content: { "*/*": { schema: { type: "string", format: "binary" } } },
      },
      responses: {
        "201": { description: "The created file.", content: jsonContent("File") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
        "413": payloadTooLarge,
      },
    },
  },
  "/drives/{id}/trash": {
    get: {
      operationId: "listDriveTrash",
      summary: "List the trashed entries of a drive, folders first, then by name",
      description:
        "The trash has no sort or direction parameter: entries are always ordered folders first, then by name ascending. A sort or direction parameter is rejected with 400 VALIDATION_FAILED.",
      parameters: [driveIdParameter, ...trashListQueryParameters],
      responses: {
        "200": { description: "One page of trashed entries.", content: jsonContent("FileList") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    delete: {
      operationId: "emptyDriveTrash",
      summary: "Permanently delete everything in the trash of a drive",
      parameters: [driveIdParameter],
      responses: {
        "204": { description: "The trash of the drive is empty." },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/files/search": {
    get: {
      operationId: "searchFiles",
      summary: "Search the files the signed-in person can see, by name, across the given drives",
      parameters: [
        {
          name: "q",
          in: "query",
          required: true,
          schema: z.toJSONSchema(fileSearchQuerySchema.shape.q),
        },
        {
          name: "driveId",
          in: "query",
          required: false,
          description:
            "A drive to search. Repeat the parameter to search several drives. Without it no drive is searched.",
          schema: {
            type: "array",
            items: { type: "string", format: "uuid" },
            minItems: 1,
            maxItems: 10,
          },
        },
        {
          name: "limit",
          in: "query",
          required: false,
          schema: z.toJSONSchema(fileSearchQuerySchema.shape.limit),
        },
        { name: "cursor", in: "query", required: false, schema: { type: "string" } },
        booleanQueryParameter(
          "includeFolders",
          "Also list live folders whose name matches. Folder hits are marked isFolder true and carry parentPath, the names of their ancestor folders, root first. Without it only files are listed.",
        ),
      ],
      responses: {
        "200": {
          description:
            "A page of matching files, and folders when includeFolders is true, and the cursor of the next page.",
          content: jsonContent("FileSearchResult"),
        },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  "/files/{id}": {
    get: {
      operationId: "getFile",
      summary: "Get a file or folder with its breadcrumbs",
      parameters: [fileIdParameter],
      responses: {
        "200": { description: "The entry.", content: jsonContent("FileDetails") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    patch: {
      operationId: "renameFile",
      summary: "Rename a file or folder",
      parameters: [fileIdParameter],
      requestBody: { required: true, content: jsonContent("RenameFileRequest") },
      responses: {
        "200": { description: "The renamed entry.", content: jsonContent("File") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
    delete: {
      operationId: "purgeFile",
      summary: "Permanently delete a trashed file or folder with its versions",
      parameters: [fileIdParameter],
      responses: {
        "204": { description: "The entry was permanently deleted." },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": notTrashed,
      },
    },
  },
  "/files/{id}/children": {
    get: {
      operationId: "listFileChildren",
      summary: "List the entries inside a folder, folders first, then by name",
      parameters: [fileIdParameter, ...listQueryParameters],
      responses: {
        "200": { description: "One page of entries.", content: jsonContent("FileList") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/files/{id}/move": {
    post: {
      operationId: "moveFile",
      summary: "Move a file or folder to another folder or drive",
      parameters: [fileIdParameter],
      requestBody: { required: true, content: jsonContent("MoveFileRequest") },
      responses: {
        "200": {
          description:
            "The moved entry. A move to a drive of another owner copies the entry and its subtree, removes the source, and sets crossOwnerNotice to true.",
          content: jsonContent("MoveFileResult"),
        },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": errorResponse(
          "INVALID_MOVE: a folder cannot move into itself or into its own subtree, the subtree is larger than the move limit, or the source changed during a cross-owner move. NAME_TAKEN: the target folder already has this name.",
        ),
      },
    },
  },
  "/files/{id}/content": {
    get: {
      operationId: "downloadFile",
      summary: "Download the current version of a file",
      parameters: [fileIdParameter, contentDispositionParameter, rangeHeaderParameter],
      responses: downloadResponses,
    },
  },
  "/files/{id}/content-tickets": {
    post: {
      operationId: "createContentTicket",
      summary: "Issue a one-time link to the content of a file or one of its versions",
      description:
        "An attachment ticket is single use and lives 60 seconds. An inline ticket can be used again and lives 5 minutes. The link is GET /file-content/{ticket}. It needs no bearer token, because a browser loads it directly. The ticket is never logged and is stored only as a hash.",
      parameters: [fileIdParameter],
      requestBody: { required: true, content: jsonContent("ContentTicketRequest") },
      responses: {
        "201": {
          description: "The ticket and when it expires.",
          content: jsonContent("ContentTicket"),
        },
        "400": errorResponse(
          "IS_FOLDER: the target is a folder and has no content. VALIDATION_FAILED: the id, the version id or the body does not match the request schema.",
        ),
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/shared-covers/{id}/content-tickets": {
    post: {
      operationId: "createSharedCoverTicket",
      summary: "Issue a link to a meal cover that its publisher shares with the server",
      description:
        "Any signed-in person may call it. The id is the file id of a meal cover. The ticket is inline, can be used again and lives 5 minutes, and is read through GET /file-content/{ticket}. The content is sent with a generic file name. A file that is not shared, or that no publisher can read any more, answers 404.",
      parameters: [fileIdParameter],
      responses: {
        "201": {
          description: "The ticket and when it expires.",
          content: jsonContent("ContentTicket"),
        },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/file-content/{ticket}": {
    get: {
      operationId: "getFileContentByTicket",
      summary: "Read the content of a file through a one-time link",
      description:
        "The request has no Authorization header and no cookie. An expired, unknown, malformed or already used ticket answers 404 NOT_FOUND with the same body. The response sends Referrer-Policy: no-referrer and never sets a cookie. Headers and Range handling are the same as GET /files/{id}/content.",
      security: [],
      parameters: [ticketParameter, rangeHeaderParameter],
      responses: {
        "200": downloadResponses["200"],
        "206": downloadResponses["206"],
        "404": notFound,
        "416": downloadResponses["416"],
      },
    },
  },
  "/files/{id}/trash": {
    post: {
      operationId: "trashFile",
      summary: "Move a file or folder to the trash",
      parameters: [fileIdParameter],
      responses: {
        "200": { description: "The trashed entry.", content: jsonContent("File") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/files/{id}/restore": {
    post: {
      operationId: "restoreFile",
      summary: "Restore a trashed file or folder",
      parameters: [fileIdParameter],
      responses: {
        "200": { description: "The restored entry.", content: jsonContent("File") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": {
          description:
            "NOT_TRASHED: the entry is not in the trash. NAME_TAKEN: a live entry in its folder has this name and the restore lost a race for it.",
          content: jsonContent("ErrorResponse"),
        },
      },
    },
  },
  "/files/{id}/versions": {
    get: {
      operationId: "listFileVersions",
      summary: "List the versions of a file, newest first",
      parameters: [fileIdParameter],
      responses: {
        "200": { description: "The versions.", content: jsonContent("FileVersionList") },
        "400": isFolder,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    post: {
      operationId: "uploadFileVersion",
      summary: "Upload a new version of a file, which becomes the current version",
      description:
        "The body is the new file bytes as they are. The declared Content-Type is the media type of the new version; without it the file keeps its current media type.",
      parameters: [fileIdParameter],
      requestBody: {
        required: true,
        content: { "*/*": { schema: { type: "string", format: "binary" } } },
      },
      responses: {
        "201": {
          description: "The file with its new current version.",
          content: jsonContent("File"),
        },
        "400": isFolder,
        "401": unauthenticated,
        "404": notFound,
        "413": payloadTooLarge,
      },
    },
  },
  "/files/{id}/versions/{versionId}": {
    delete: {
      operationId: "deleteFileVersion",
      summary: "Delete a version of a file that is not its current version",
      parameters: [fileIdParameter, fileVersionIdParameter],
      responses: {
        "204": { description: "The version and its bytes are removed." },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": currentVersion,
      },
    },
  },
  "/files/{id}/versions/{versionId}/content": {
    get: {
      operationId: "downloadFileVersion",
      summary: "Download one version of a file",
      parameters: [
        fileIdParameter,
        fileVersionIdParameter,
        contentDispositionParameter,
        rangeHeaderParameter,
      ],
      responses: downloadResponses,
    },
  },
  "/files/{id}/versions/{versionId}/restore": {
    post: {
      operationId: "restoreFileVersion",
      summary: "Make an earlier version the current version of a file",
      parameters: [fileIdParameter, fileVersionIdParameter],
      responses: {
        "200": {
          description: "The file with its restored current version.",
          content: jsonContent("File"),
        },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  "/uploads": {
    post: {
      operationId: "createUpload",
      summary: "Start a resumable upload of a new file or a new version of an existing file",
      requestBody: { required: true, content: jsonContent("CreateUploadRequest") },
      responses: {
        "201": {
          description: "The upload session. Send the bytes with PATCH.",
          content: jsonContent("Upload"),
        },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
  },
  "/uploads/{id}": {
    get: {
      operationId: "getUpload",
      summary: "Read how many bytes an upload session has received",
      parameters: [uploadIdParameter],
      responses: {
        "200": { description: "The upload session.", content: jsonContent("Upload") },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    patch: {
      operationId: "appendUploadBytes",
      summary:
        "Append bytes to an upload session; the request that completes the file returns the file",
      parameters: [uploadIdParameter, uploadOffsetHeader],
      requestBody: {
        required: true,
        content: {
          "application/offset+octet-stream": { schema: { type: "string", format: "binary" } },
        },
      },
      responses: {
        "200": {
          description: "The session, with the file once every byte has arrived.",
          content: jsonContent("Upload"),
        },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": errorResponse(
          "UPLOAD_OFFSET_MISMATCH: the Upload-Offset header does not equal the bytes received so far. NAME_TAKEN: another live entry in the folder took the name before the upload completed.",
        ),
      },
    },
    delete: {
      operationId: "abortUpload",
      summary: "Abort an upload session and discard the bytes it received",
      parameters: [uploadIdParameter],
      responses: {
        "204": { description: "The session was aborted." },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
} as const;
