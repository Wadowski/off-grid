// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER } from "./constants.js";
import { toNotesPath } from "./to-notes-path.js";

export const toNoteLinkPath = (noteId: string): string =>
  toNotesPath({ owner: PERSONAL_OWNER, noteId });
