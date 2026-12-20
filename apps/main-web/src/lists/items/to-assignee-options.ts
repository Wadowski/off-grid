// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListItemAssigneeOption, ListItemShare } from "./types.js";

export const toAssigneeOptions = (shares: readonly ListItemShare[]): ListItemAssigneeOption[] =>
  shares.map((share) => ({ value: share.sharedWithUserId, label: share.sharedWithDisplayName }));
