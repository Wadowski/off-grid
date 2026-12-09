// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNotesGroup } from "./types.js";

export const findSharerGroup = (
  groups: readonly SharedNotesGroup[],
  sharerId: string,
): SharedNotesGroup | null => groups.find((group) => group.sharedByUserId === sharerId) ?? null;
