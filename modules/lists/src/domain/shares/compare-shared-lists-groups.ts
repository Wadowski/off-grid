// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SharedListsGroup } from "../../types.js";

export const compareSharedListsGroups = (a: SharedListsGroup, b: SharedListsGroup): number =>
  a.sharedByDisplayName.localeCompare(b.sharedByDisplayName) ||
  a.sharedByUserId.localeCompare(b.sharedByUserId);
