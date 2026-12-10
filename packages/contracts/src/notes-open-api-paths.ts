// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { noteFolderListQuerySchema } from "./note-folder-list-query-schema.js";
import { noteFolderParamsSchema } from "./note-folder-params-schema.js";
import { noteListQuerySchema } from "./note-list-query-schema.js";
import { noteParamsSchema } from "./note-params-schema.js";
import { noteShareParamsSchema } from "./note-share-params-schema.js";
import { noteTagListQuerySchema } from "./note-tag-list-query-schema.js";
import { noteTodoParamsSchema } from "./note-todo-params-schema.js";
import { noteTrashListQuerySchema } from "./note-trash-list-query-schema.js";
import { notesRoutes } from "./notes-routes.js";
import { toOpenApiPath } from "./open-api-path.js";
import { noteShareTargetListQuerySchema } from "./note-share-target-list-query-schema.js";
import { booleanQueryParameter } from "./boolean-query-parameter.js";
import { jsonContent } from "./json-content.js";
import { noteRequestBody } from "./note-request-body.js";

const errorContent = jsonContent("ErrorResponse");
const noteContent = jsonContent("Note");
const noteListContent = jsonContent("NoteList");
const noteFolderContent = jsonContent("NoteFolder");
const noteFolderListContent = jsonContent("NoteFolderList");
const noteShareContent = jsonContent("NoteShare");
const noteShareListContent = jsonContent("NoteShareList");
const noteMoveContent = jsonContent("MoveNoteResult");
const noteFolderMoveContent = jsonContent("MoveNoteFolderResult");
const noteTagListContent = jsonContent("NoteTagCountList");
const sharedWithMeContent = jsonContent("SharedNotesGroupList");
const shareTargetListContent = jsonContent("NoteShareTargetList");
const mentionableListContent = jsonContent("NoteMentionableList");
const versionConflictContent = jsonContent("NoteVersionConflict");

const unauthenticated = {
  description: "UNAUTHENTICATED: the request has no signed-in person.",
  content: errorContent,
};

const validationFailed = {
  description:
    "VALIDATION_FAILED: a path parameter, query value or body does not match the request schema. Content or a title over its limit is refused with this code too.",
  content: errorContent,
};

const folderValidationFailed = {
  description:
    "VALIDATION_FAILED: a path parameter, query value or body does not match the request schema, or the folder would be nested deeper than five levels. A family scope with no active family is refused with this code too.",
  content: errorContent,
};

const notFound = {
  description:
    "NOT_FOUND: the note, folder or share does not exist or the person cannot see it. Hidden items are never reported as forbidden.",
  content: errorContent,
};

const forbidden = {
  description:
    "FORBIDDEN: the note is visible to the person, but the action needs more access than they have, for example a sharee who trashes or moves the note.",
  content: errorContent,
};

const versionConflict = {
  description:
    "VERSION_CONFLICT: expectedVersion is not the current version. The body carries the current version and never the content or title.",
  content: versionConflictContent,
};

const notTrashed = {
  description: "NOT_TRASHED: the note is not in the trash, so it cannot be deleted permanently.",
  content: errorContent,
};

const nameTaken = {
  description: "NAME_TAKEN: another folder with the same parent already has this name.",
  content: errorContent,
};

const invalidMove = {
  description:
    "INVALID_MOVE: the target would exceed the folder depth or the copy limit of a cross-owner move, or the target folder is in the trash.",
  content: errorContent,
};

const noteIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(noteParamsSchema.shape.id),
};

const noteFolderIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(noteFolderParamsSchema.shape.id),
};

const noteTodoIndexParameter = {
  name: "index",
  in: "path",
  required: true,
  description: "The zero-based position of the checklist item in the note content.",
  schema: z.toJSONSchema(noteTodoParamsSchema.shape.index),
};

const sharedWithUserIdParameter = {
  name: "sharedWithUserId",
  in: "path",
  required: true,
  schema: z.toJSONSchema(noteShareParamsSchema.shape.sharedWithUserId),
};

const cursorParameter = {
  name: "cursor",
  in: "query",
  required: false,
  schema: z.toJSONSchema(noteListQuerySchema.shape.cursor.unwrap()),
};

const limitParameter = {
  name: "limit",
  in: "query",
  required: false,
  schema: z.toJSONSchema(noteListQuerySchema.shape.limit),
};

const scopeParameter = {
  name: "scope",
  in: "query",
  required: false,
  description: "personal is the signed-in person's own notes. family is the active family.",
  schema: z.toJSONSchema(noteListQuerySchema.shape.scope.unwrap()),
};

const noteListParameters = [
  cursorParameter,
  limitParameter,
  {
    name: "sort",
    in: "query",
    required: false,
    description: "The time the notes are ordered by.",
    schema: z.toJSONSchema(noteListQuerySchema.shape.sort),
  },
  {
    name: "direction",
    in: "query",
    required: false,
    description: "The order of the sort field. Pinned notes always come first.",
    schema: z.toJSONSchema(noteListQuerySchema.shape.direction),
  },
  scopeParameter,
  {
    name: "folderId",
    in: "query",
    required: false,
    schema: z.toJSONSchema(noteListQuerySchema.shape.folderId.unwrap()),
  },
  {
    name: "tag",
    in: "query",
    required: false,
    description: "A tag the note must carry. Repeat the parameter; all given tags must match.",
    schema: { type: "array", items: { type: "string" }, maxItems: 10 },
  },
  booleanQueryParameter("pinned", "Only pinned notes (true) or only unpinned notes (false)."),
  booleanQueryParameter("archived", "Archived notes (true) or the default active notes (false)."),
  {
    name: "q",
    in: "query",
    required: false,
    description:
      "Notes whose title or content match every word of the text (prefix per word), ranked by relevance. While q is set, pinned-first and sort do not apply, and total counts at most 500 matches.",
    schema: z.toJSONSchema(noteListQuerySchema.shape.q.unwrap()),
  },
  booleanQueryParameter(
    "hasOpenTodos",
    "Notes with open checklist items (true) or without (false).",
  ),
  booleanQueryParameter(
    "todo",
    "Notes flagged as a to-do (true) or not (false). With sort=due, dated to-dos come first by end date, then undated ones.",
  ),
];

const trashCursorParameter = {
  name: "cursor",
  in: "query",
  required: false,
  schema: z.toJSONSchema(noteTrashListQuerySchema.shape.cursor.unwrap()),
};

const trashListParameters = [trashCursorParameter, limitParameter];

const shareTargetParameters = [
  {
    name: "query",
    in: "query",
    required: false,
    description: "Text to match against display names, at most 100 characters.",
    schema: z.toJSONSchema(noteShareTargetListQuerySchema.shape.query.unwrap()),
  },
  cursorParameter,
  limitParameter,
];

const folderScopeParameter = {
  name: "scope",
  in: "query",
  required: false,
  description: "personal is the signed-in person's own folders. family is the active family.",
  schema: z.toJSONSchema(noteFolderListQuerySchema.shape.scope.unwrap()),
};

const folderListParameters = [
  folderScopeParameter,
  booleanQueryParameter("trashed", "Trashed folders (true) or live folders (false, the default)."),
];

const tagListParameters = [
  scopeParameter,
  {
    name: "folderId",
    in: "query",
    required: false,
    schema: z.toJSONSchema(noteTagListQuerySchema.shape.folderId.unwrap()),
  },
];

export const notesOpenApiPaths = {
  [toOpenApiPath(notesRoutes.notes)]: {
    get: {
      operationId: "listNotes",
      summary: "List the notes the signed-in person can see, pinned first",
      parameters: noteListParameters,
      responses: {
        "200": { description: "One page of notes.", content: noteListContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
    post: {
      operationId: "createNote",
      summary: "Create a note in the personal or the active family scope",
      requestBody: noteRequestBody("CreateNoteRequest"),
      responses: {
        "201": { description: "The created note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteTrash)]: {
    get: {
      operationId: "listNoteTrash",
      summary: "List the trashed notes the signed-in person can see",
      parameters: trashListParameters,
      responses: {
        "200": { description: "One page of trashed notes.", content: noteListContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteTags)]: {
    get: {
      operationId: "listNoteTags",
      summary: "Count the tags of the live notes in a scope or a folder",
      parameters: tagListParameters,
      responses: {
        "200": { description: "The tags with their note counts.", content: noteTagListContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(notesRoutes.sharedWithMe)]: {
    get: {
      operationId: "listSharedWithMe",
      summary: "List the live notes shared with the signed-in person, grouped by the sharer",
      responses: {
        "200": { description: "The groups.", content: sharedWithMeContent },
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteShareTargets)]: {
    get: {
      operationId: "listNoteShareTargets",
      summary: "List the people the signed-in person can share a note with",
      parameters: shareTargetParameters,
      responses: {
        "200": { description: "One page of people.", content: shareTargetListContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteMentionables)]: {
    get: {
      operationId: "listNoteMentionables",
      summary: "List the people the signed-in person can mention in a note",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The people who can be mentioned.", content: mentionableListContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.note)]: {
    get: {
      operationId: "getNote",
      summary: "Get a note with its full content",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    patch: {
      operationId: "updateNote",
      summary: "Save the title, content or color of a note with its expected version",
      parameters: [noteIdParameter],
      requestBody: noteRequestBody("UpdateNoteRequest"),
      responses: {
        "200": { description: "The saved note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": versionConflict,
      },
    },
    delete: {
      operationId: "purgeNote",
      summary: "Permanently delete a trashed note with its shares and tags",
      parameters: [noteIdParameter],
      responses: {
        "204": { description: "The note was permanently deleted." },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": notTrashed,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteTrashAction)]: {
    post: {
      operationId: "trashNote",
      summary: "Move a note to the trash",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The trashed note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteRestore)]: {
    post: {
      operationId: "restoreNote",
      summary: "Restore a trashed note to its folder, or to no folder when that folder is trashed",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The restored note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.notePin)]: {
    put: {
      operationId: "pinNote",
      summary: "Pin a note so that it sorts first",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The pinned note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
    delete: {
      operationId: "unpinNote",
      summary: "Unpin a note",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The unpinned note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteArchive)]: {
    put: {
      operationId: "archiveNote",
      summary: "Archive a note, which hides it from the default list",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The archived note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
    delete: {
      operationId: "unarchiveNote",
      summary: "Return an archived note to the default list",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The note.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteMove)]: {
    post: {
      operationId: "moveNote",
      summary: "Move a note to another folder, or to the other scope",
      description:
        "A move between a personal and a family scope copies the note, which then has a new id, and the result carries crossOwnerNotice true.",
      parameters: [noteIdParameter],
      requestBody: noteRequestBody("MoveNoteRequest"),
      responses: {
        "200": { description: "The moved note.", content: noteMoveContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": invalidMove,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteTodo)]: {
    put: {
      operationId: "toggleNoteTodo",
      summary: "Check or uncheck one checklist item of a note",
      parameters: [noteIdParameter, noteTodoIndexParameter],
      requestBody: noteRequestBody("ToggleNoteTodoRequest"),
      responses: {
        "200": { description: "The note with the checklist item changed.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": versionConflict,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteTodoFlag)]: {
    put: {
      operationId: "setNoteTodo",
      summary: "Mark a note as a to-do, with an optional end date",
      parameters: [noteIdParameter],
      requestBody: noteRequestBody("SetNoteTodoRequest"),
      responses: {
        "200": { description: "The note marked as a to-do.", content: noteContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
    delete: {
      operationId: "clearNoteTodo",
      summary: "Remove the to-do flag and the end date from a note",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The note without the to-do flag.", content: noteContent },
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteShares)]: {
    get: {
      operationId: "listNoteShares",
      summary: "List the people a note is shared with",
      parameters: [noteIdParameter],
      responses: {
        "200": { description: "The shares.", content: noteShareListContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    post: {
      operationId: "shareNote",
      summary: "Share a note with one person at the view or edit level",
      description:
        "Answers 201 with the new share, or 200 when the person already has a share with the same level. A refused target is always the same 400 VALIDATION_FAILED.",
      parameters: [noteIdParameter],
      requestBody: noteRequestBody("CreateNoteShareRequest"),
      responses: {
        "200": {
          description: "The share already existed at this level.",
          content: noteShareContent,
        },
        "201": { description: "The created share.", content: noteShareContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteShare)]: {
    patch: {
      operationId: "updateNoteShare",
      summary: "Change the level of a share between view and edit",
      parameters: [noteIdParameter, sharedWithUserIdParameter],
      requestBody: noteRequestBody("UpdateNoteShareRequest"),
      responses: {
        "200": { description: "The changed share.", content: noteShareContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
    delete: {
      operationId: "removeNoteShare",
      summary: "Remove a share, or leave a note that was shared with the signed-in person",
      parameters: [noteIdParameter, sharedWithUserIdParameter],
      responses: {
        "204": { description: "The share was removed." },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteFolders)]: {
    get: {
      operationId: "listNoteFolders",
      summary: "List the live or trashed note folders of a scope",
      parameters: folderListParameters,
      responses: {
        "200": { description: "The folders.", content: noteFolderListContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
    post: {
      operationId: "createNoteFolder",
      summary: "Create a note folder at the root or inside another folder",
      requestBody: noteRequestBody("CreateNoteFolderRequest"),
      responses: {
        "201": { description: "The created folder.", content: noteFolderContent },
        "400": folderValidationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteFolder)]: {
    patch: {
      operationId: "renameNoteFolder",
      summary: "Rename a note folder",
      parameters: [noteFolderIdParameter],
      requestBody: noteRequestBody("RenameNoteFolderRequest"),
      responses: {
        "200": { description: "The renamed folder.", content: noteFolderContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
    delete: {
      operationId: "trashNoteFolder",
      summary: "Move a note folder to the trash; its notes are hidden with it",
      parameters: [noteFolderIdParameter],
      responses: {
        "204": { description: "The folder was moved to the trash." },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteFolderRestore)]: {
    post: {
      operationId: "restoreNoteFolder",
      summary: "Restore a trashed note folder",
      parameters: [noteFolderIdParameter],
      responses: {
        "200": { description: "The restored folder.", content: noteFolderContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": nameTaken,
      },
    },
  },
  [toOpenApiPath(notesRoutes.noteFolderMove)]: {
    post: {
      operationId: "moveNoteFolder",
      summary: "Move a note folder under another folder or to the root, or to the other scope",
      description:
        "A move between a personal and a family scope copies the folder and its notes, and the result carries crossOwnerNotice true.",
      parameters: [noteFolderIdParameter],
      requestBody: noteRequestBody("MoveNoteFolderRequest"),
      responses: {
        "200": { description: "The moved folder.", content: noteFolderMoveContent },
        "400": folderValidationFailed,
        "401": unauthenticated,
        "404": notFound,
        "409": invalidMove,
      },
    },
  },
};
