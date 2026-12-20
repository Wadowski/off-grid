// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  LISTS_FAMILY_VIEW_PREFIX,
  LISTS_FIXED_VIEWS,
  LISTS_SHARED_VIEW_PREFIX,
} from "./constants.js";
import type { ListsView } from "./types.js";

export const toListsView = (view: string): ListsView | null => {
  const fixed = LISTS_FIXED_VIEWS.find((candidate) => candidate.kind === view);
  if (fixed !== undefined) {
    return fixed;
  }
  if (view.startsWith(LISTS_FAMILY_VIEW_PREFIX) && view.length > LISTS_FAMILY_VIEW_PREFIX.length) {
    return { kind: "family", id: view.slice(LISTS_FAMILY_VIEW_PREFIX.length) };
  }
  if (view.startsWith(LISTS_SHARED_VIEW_PREFIX) && view.length > LISTS_SHARED_VIEW_PREFIX.length) {
    return { kind: "shared", id: view.slice(LISTS_SHARED_VIEW_PREFIX.length) };
  }
  return null;
};
