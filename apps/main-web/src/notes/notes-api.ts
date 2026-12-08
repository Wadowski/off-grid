// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import type { NoteOwnerScope } from "./types.js";

export const listNoteFolders = ({ scope, familyId }: NoteOwnerScope) =>
  webNotesClient.listNoteFolders({ scope }, familyId);

export const countNotes = (
  { scope, familyId }: NoteOwnerScope,
  filters: { readonly pinned?: "true"; readonly archived?: "true" } = {},
) => webNotesClient.listNotes({ scope, limit: 1, ...filters }, familyId).then((page) => page.total);

export const countTrashedNotes = () =>
  webNotesClient.listNoteTrash({ limit: 1 }).then((page) => page.total);

export const listNoteTags = ({ scope, familyId }: NoteOwnerScope) =>
  webNotesClient.listNoteTags({ scope }, familyId);

export const createNoteFolder = (
  { scope, familyId }: NoteOwnerScope,
  name: string,
) => webNotesClient.createNoteFolder({ scope, parentId: null, name }, familyId);
