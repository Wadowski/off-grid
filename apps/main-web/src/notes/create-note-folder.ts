// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import type { NoteOwnerScope } from "./types.js";

export const createNoteFolder = (
  { scope, familyId }: NoteOwnerScope,
  name: string,
  parentId: string | null = null,
) => webNotesClient.createNoteFolder({ scope, parentId, name }, familyId);
