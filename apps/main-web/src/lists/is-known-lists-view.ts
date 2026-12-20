// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toListsView } from "./to-lists-view.js";

export const isKnownListsView = (view: string, familyIds: readonly string[]): boolean => {
  const parsed = toListsView(view);
  if (parsed === null) {
    return false;
  }
  return parsed.kind !== "family" || familyIds.includes(parsed.id);
};
