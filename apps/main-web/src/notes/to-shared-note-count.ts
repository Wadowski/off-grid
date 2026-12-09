// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNotesGroup } from "./types.js";

export const toSharedNoteCount = (groups: readonly SharedNotesGroup[]): number =>
  groups.reduce((total, group) => total + group.notes.length, 0);
