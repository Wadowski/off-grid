// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SMART_VIEW_ALL } from "./constants.js";
import { toNotesPath } from "./to-notes-path.js";
import type { NoteOwner } from "./types.js";

export const toSearchPath = (owner: NoteOwner, query: string): string => {
  const params = new URLSearchParams({ q: query });
  return `${toNotesPath({ owner, folder: SMART_VIEW_ALL })}?${params.toString()}`;
};
