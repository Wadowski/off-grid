// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedListEntry } from "../../types.js";

export const compareSharedListEntries = (a: SharedListEntry, b: SharedListEntry): number =>
  b.updatedAt.getTime() - a.updatedAt.getTime() || a.listId.localeCompare(b.listId);
