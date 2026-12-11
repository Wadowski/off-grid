// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import { LINKABLE_NOTES_PAGE_SIZE } from "./constants.js";
import type { NotesListPage } from "./types.js";

export const listLinkableNotesPage = (
  query: string,
  familyId: string | undefined,
  cursor: string | null,
): Promise<NotesListPage> =>
  webNotesClient.listNotes(
    {
      archived: "false",
      sort: "updated",
      scope: familyId === undefined ? "personal" : "family",
      limit: LINKABLE_NOTES_PAGE_SIZE,
      ...(query === "" ? {} : { q: query }),
      ...(cursor === null ? {} : { cursor }),
    },
    familyId,
  );
