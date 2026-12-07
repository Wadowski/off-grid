// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CreateNoteRequest, UpdateNoteRequest } from "@offgrid/contracts";
import { noteListSchema, noteSchema, notesRoutes } from "@offgrid/contracts";
import { FAMILY_HEADER } from "./constants.js";
import { fillRoute } from "./fill-route.js";
import { withNoteListQuery } from "./with-note-list-query.js";
import type { ApiClient, NoteListOptions } from "./types.js";

const familyHeaders = (familyId?: string): Record<string, string> | undefined =>
  familyId === undefined ? undefined : { [FAMILY_HEADER]: familyId };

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

  updateNote: async (noteId: string, input: UpdateNoteRequest, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "PATCH",
        noteRoute(noteId, notesRoutes.note),
        input,
        familyHeaders(familyId),
      ),
    ),

  listNotes: async (options: NoteListOptions = {}, familyId?: string) =>
    noteListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(notesRoutes.notes, options),
        undefined,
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

  archiveNote: async (noteId: string, familyId?: string) =>
    noteSchema.parse(
      await client.request(
        "PUT",
        noteRoute(noteId, notesRoutes.noteArchive),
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
});
