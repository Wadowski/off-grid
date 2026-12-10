// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import { NOTES_PAGE_SIZE } from "./constants.js";

export const listTrashNotes = (cursor: string | null, familyId: string | undefined) =>
  webNotesClient.listNoteTrash(
    {
      limit: NOTES_PAGE_SIZE,
      ...(cursor === null ? {} : { cursor }),
    },
    familyId,
  );
