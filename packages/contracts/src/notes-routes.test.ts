// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { noteFolderParamsSchema } from "./note-folder-params-schema.js";
import { noteParamsSchema } from "./note-params-schema.js";
import { noteShareParamsSchema } from "./note-share-params-schema.js";
import { noteTodoParamsSchema } from "./note-todo-params-schema.js";
import { notesRoutes } from "./notes-routes.js";

const placeholdersOf = (path: string): string[] =>
  path
    .split("/")
    .filter((segment) => segment.startsWith(":"))
    .map((segment) => segment.slice(1));

describe("notesRoutes", () => {
  it("lists every notes, folders, shares, tags and shared-with-me route with its path", () => {
    expect(notesRoutes).toEqual({
      notes: "/notes",
      noteTrash: "/notes/trash",
      noteTags: "/notes/tags",
      sharedWithMe: "/notes/shared-with-me",
      noteShareTargets: "/notes/share-targets",
      noteMentionables: "/notes/:id/mentionables",
      note: "/notes/:id",
      noteTrashAction: "/notes/:id/trash",
      noteRestore: "/notes/:id/restore",
      notePin: "/notes/:id/pin",
      noteArchive: "/notes/:id/archive",
      noteMove: "/notes/:id/move",
      noteTodo: "/notes/:id/todos/:index",
      noteTodoFlag: "/notes/:id/todo",
      noteShares: "/notes/:id/shares",
      noteShare: "/notes/:id/shares/:sharedWithUserId",
      noteFolders: "/note-folders",
      noteFolder: "/note-folders/:id",
      noteFolderRestore: "/note-folders/:id/restore",
      noteFolderMove: "/note-folders/:id/move",
    });
  });

  it("names the path parameters that each params schema validates", () => {
    expect(placeholdersOf(notesRoutes.note)).toEqual(Object.keys(noteParamsSchema.shape));
    expect(placeholdersOf(notesRoutes.noteTodo)).toEqual(Object.keys(noteTodoParamsSchema.shape));
    expect(placeholdersOf(notesRoutes.noteShare)).toEqual(Object.keys(noteShareParamsSchema.shape));
    expect(placeholdersOf(notesRoutes.noteFolder)).toEqual(
      Object.keys(noteFolderParamsSchema.shape),
    );
  });
});
