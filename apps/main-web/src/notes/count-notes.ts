// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import type { NoteCountFilters, NoteOwnerScope } from "./types.js";

export const countNotes = ({ scope, familyId }: NoteOwnerScope, filters: NoteCountFilters = {}) =>
  webNotesClient.listNotes({ scope, limit: 1, ...filters }, familyId).then((page) => page.total);
