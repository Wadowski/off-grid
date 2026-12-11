// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MoveNoteRequest } from "@offgrid/contracts";
import { webNotesClient } from "../api/web-api-client.js";

export const moveNote = (noteId: string, input: MoveNoteRequest, familyId: string | undefined) =>
  webNotesClient.moveNote(noteId, input, familyId);
