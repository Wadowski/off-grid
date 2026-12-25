// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LISTS_DEFAULT_VIEW } from "./constants.js";
import { toListsView } from "./to-lists-view.js";
import type { CreatedList } from "./types.js";

export const toCreatedListView = (view: string, list: CreatedList): string => {
  const current = toListsView(view);
  const belongs =
    (current?.kind === "general" && list.listType === "general") ||
    (current?.kind === "shopping" && list.listType === "shopping") ||
    (current?.kind === "personal" && list.ownerFamilyId === null) ||
    (current?.kind === "family" && list.ownerFamilyId === current.id);
  return belongs ? view : LISTS_DEFAULT_VIEW;
};
