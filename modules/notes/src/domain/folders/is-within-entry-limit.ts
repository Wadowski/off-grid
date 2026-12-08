// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { CROSS_OWNER_MOVE_MAX_ENTRIES } from "@offgrid/contracts";

export const isWithinEntryLimit = (entryCount: number): boolean =>
  entryCount <= CROSS_OWNER_MOVE_MAX_ENTRIES;
