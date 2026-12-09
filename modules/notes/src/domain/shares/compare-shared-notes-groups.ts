// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedNotesGroup } from "../../types.js";

export const compareSharedNotesGroups = (a: SharedNotesGroup, b: SharedNotesGroup): number =>
  a.sharedByDisplayName.localeCompare(b.sharedByDisplayName) ||
  a.sharedByUserId.localeCompare(b.sharedByUserId);
