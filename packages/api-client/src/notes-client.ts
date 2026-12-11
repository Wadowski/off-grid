// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  CreateNoteFolderRequest,
  CreateNoteRequest,
  CreateNoteShareRequest,
  MoveNoteFolderRequest,
  MoveNoteRequest,
  RenameNoteFolderRequest,
  ToggleNoteTodoRequest,
  SetNoteTodoRequest,
  UpdateNoteRequest,
  UpdateNoteShareRequest,
} from "@offgrid/contracts";
import {
  moveNoteFolderResultSchema,
  moveNoteResultSchema,
  noteFolderListSchema,
  noteFolderSchema,
  noteListSchema,
  noteMentionableListSchema,
  noteSchema,
  noteShareListSchema,
  noteShareSchema,
  noteShareTargetListSchema,
  noteTagCountListSchema,
  notesRoutes,
  sharedNotesGroupListSchema,
} from "@offgrid/contracts";
import { FAMILY_HEADER } from "./constants.js";
import { fillRoute } from "./fill-route.js";
import { withNoteListQuery } from "./with-note-list-query.js";
import type {
  ApiClient,
  NoteFolderListOptions,
  NoteListOptions,
  NoteShareTargetListOptions,
  NoteTagListOptions,
  NoteTrashListOptions,
} from "./types.js";

const familyHeaders = (familyId?: string): Record<string, string> | undefined =>
  familyId === undefined ? undefined : { [FAMILY_HEADER]: familyId };

const noteShareRoute = (noteId: string, sharedWithUserId: string): string =>
  fillRoute(notesRoutes.noteShare, { id: noteId, sharedWithUserId });

const noteRoute = (noteId: string, route: string): string => fillRoute(route, { id: noteId });

export const createNotesClient = (client: ApiClient) => ({
  createNote: async (input: CreateNoteRequest, familyId?: string) =>
    noteSchema.parse(
      await client.request("POST", notesRoutes.notes, input, familyHeaders(familyId)),
    ),

  getNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "GET",
        noteRoute(noteId, notesRoutes.note),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  listNoteMentionables: async (noteId: string, familyId?: string) =>
    noteMentionableListSchema.parse(
      await client.request(
        "GET",
        noteRoute(noteId, notesRoutes.noteMentionables),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  updateNote: async (noteId: string, input: UpdateNoteRequest, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "PATCH",
        noteRoute(noteId, notesRoutes.note),
        input,
        familyHeaders(familyId),
      ),
    ),

  listNotes: async (options: NoteListOptions = {}, familyId?: string, signal?: AbortSignal) =>
    noteListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(notesRoutes.notes, options),
        undefined,
        familyHeaders(familyId),
        signal,
      ),
    ),

  toggleNoteTodo: async (
    noteId: string,
    index: number,
    input: ToggleNoteTodoRequest,
    familyId?: string,
  ) =>
    noteSchema.parse(
      await client.request(
        "PUT",
        fillRoute(notesRoutes.noteTodo, { id: noteId, index: String(index) }),
        input,
        familyHeaders(familyId),
      ),
    ),

  pinNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "PUT",
        noteRoute(noteId, notesRoutes.notePin),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  unpinNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "DELETE",
        noteRoute(noteId, notesRoutes.notePin),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  setNoteTodo: async (noteId: string, input: SetNoteTodoRequest = {}, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "PUT",
        noteRoute(noteId, notesRoutes.noteTodoFlag),
        input,
        familyHeaders(familyId),
      ),
    ),

  clearNoteTodo: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "DELETE",
        noteRoute(noteId, notesRoutes.noteTodoFlag),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  archiveNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "PUT",
        noteRoute(noteId, notesRoutes.noteArchive),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  trashNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "POST",
        noteRoute(noteId, notesRoutes.noteTrashAction),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  restoreNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "POST",
        noteRoute(noteId, notesRoutes.noteRestore),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  purgeNote: async (noteId: string, familyId?: string) => {
    await client.request(
      "DELETE",
      noteRoute(noteId, notesRoutes.note),
      undefined,
      familyHeaders(familyId),
    );
  },

  listNoteTrash: async (options: NoteTrashListOptions = {}, familyId?: string) =>
    noteListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(notesRoutes.noteTrash, options),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  unarchiveNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "DELETE",
        noteRoute(noteId, notesRoutes.noteArchive),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  moveNote: async (noteId: string, input: MoveNoteRequest, familyId?: string) =>
    moveNoteResultSchema.parse(
      await client.request(
        "POST",
        noteRoute(noteId, notesRoutes.noteMove),
        input,
        familyHeaders(familyId),
      ),
    ),

  listNoteFolders: async (options: NoteFolderListOptions = {}, familyId?: string) =>
    noteFolderListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(notesRoutes.noteFolders, options),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  listNoteTags: async (options: NoteTagListOptions = {}, familyId?: string) =>
    noteTagCountListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(notesRoutes.noteTags, options),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  createNoteFolder: async (input: CreateNoteFolderRequest, familyId?: string) =>
    noteFolderSchema.parse(
      await client.request("POST", notesRoutes.noteFolders, input, familyHeaders(familyId)),
    ),

  renameNoteFolder: async (folderId: string, input: RenameNoteFolderRequest, familyId?: string) =>
    noteFolderSchema.parse(
      await client.request(
        "PATCH",
        noteRoute(folderId, notesRoutes.noteFolder),
        input,
        familyHeaders(familyId),
      ),
    ),

  trashNoteFolder: async (folderId: string, familyId?: string): Promise<void> => {
    await client.request(
      "DELETE",
      noteRoute(folderId, notesRoutes.noteFolder),
      undefined,
      familyHeaders(familyId),
    );
  },

  restoreNoteFolder: async (folderId: string, familyId?: string) =>
    noteFolderSchema.parse(
      await client.request(
        "POST",
        noteRoute(folderId, notesRoutes.noteFolderRestore),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  moveNoteFolder: async (folderId: string, input: MoveNoteFolderRequest, familyId?: string) =>
    moveNoteFolderResultSchema.parse(
      await client.request(
        "POST",
        noteRoute(folderId, notesRoutes.noteFolderMove),
        input,
        familyHeaders(familyId),
      ),
    ),

  listNoteShares: async (noteId: string, familyId?: string) =>
    noteShareListSchema.parse(
      await client.request(
        "GET",
        noteRoute(noteId, notesRoutes.noteShares),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  shareNote: async (noteId: string, input: CreateNoteShareRequest, familyId?: string) =>
    noteShareSchema.parse(
      await client.request(
        "POST",
        noteRoute(noteId, notesRoutes.noteShares),
        input,
        familyHeaders(familyId),
      ),
    ),

  updateNoteShare: async (
    noteId: string,
    sharedWithUserId: string,
    input: UpdateNoteShareRequest,
    familyId?: string,
  ) =>
    noteShareSchema.parse(
      await client.request(
        "PATCH",
        noteShareRoute(noteId, sharedWithUserId),
        input,
        familyHeaders(familyId),
      ),
    ),

  removeNoteShare: async (
    noteId: string,
    sharedWithUserId: string,
    familyId?: string,
  ): Promise<void> => {
    await client.request(
      "DELETE",
      noteShareRoute(noteId, sharedWithUserId),
      undefined,
      familyHeaders(familyId),
    );
  },

  listSharedWithMe: async (familyId?: string) =>
    sharedNotesGroupListSchema.parse(
      await client.request("GET", notesRoutes.sharedWithMe, undefined, familyHeaders(familyId)),
    ),

  listNoteShareTargets: async (options: NoteShareTargetListOptions = {}, familyId?: string) =>
    noteShareTargetListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(notesRoutes.noteShareTargets, options),
        undefined,
        familyHeaders(familyId),
      ),
    ),
});
