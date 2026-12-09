// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { listNoteTags } from "./list-note-tags.js";
import type { NoteOwnerScope } from "./types.js";

export const loadOwnerTags = async (ownerScope: NoteOwnerScope) => {
  const response = await listNoteTags(ownerScope);
  return response.tags;
};
