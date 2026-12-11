// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";

export const trashNoteFolder = (folderId: string, familyId: string | undefined) =>
  webNotesClient.trashNoteFolder(folderId, familyId);
