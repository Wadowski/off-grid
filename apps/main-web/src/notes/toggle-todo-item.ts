// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webNotesClient } from "../api/web-api-client.js";
import type { NoteListItem } from "./types.js";

export const toggleTodoItem = (item: NoteListItem, index: number) =>
  webNotesClient.toggleNoteTodo(
    item.id,
    index,
    { checked: true, expectedVersion: item.version },
    item.ownerFamilyId ?? undefined,
  );
