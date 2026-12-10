// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SHARED_OWNER } from "./constants.js";
import { toNotesPath } from "./to-notes-path.js";

export const toSharedNotePath = (sharerId: string, noteId: string): string =>
  toNotesPath({ owner: SHARED_OWNER, folder: sharerId, noteId });
