// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import { NOTES_LIST_PAGE_SIZE } from "./constants.js";
import type { NotesListPage, NotesListRequest } from "./types.js";

export const listNotesPage = (
  { options, familyId }: NotesListRequest,
  cursor: string | null,
): Promise<NotesListPage> =>
  webNotesClient.listNotes(
    { ...options, limit: NOTES_LIST_PAGE_SIZE, ...(cursor === null ? {} : { cursor }) },
    familyId,
  );
