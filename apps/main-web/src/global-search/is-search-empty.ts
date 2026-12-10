// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchGroup } from "./types.js";

export const isSearchEmpty = (groups: readonly SearchGroup[], isPending: boolean): boolean =>
  !isPending && groups.every((group) => group.status === "ready" && group.items.length === 0);
