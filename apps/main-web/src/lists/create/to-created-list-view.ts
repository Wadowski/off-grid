// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LISTS_DEFAULT_VIEW } from "../constants.js";
import { toListsView } from "../to-lists-view.js";
import type { CreatedList } from "./types.js";

export const toCreatedListView = (view: string, list: CreatedList): string => {
  const parsed = toListsView(view);
  const belongs =
    ((parsed?.kind === "general" || parsed?.kind === "shopping") &&
      parsed.kind === list.listType) ||
    (parsed?.kind === "personal" && list.ownerFamilyId === null) ||
    (parsed?.kind === "family" && parsed.id === list.ownerFamilyId);
  return belongs ? view : LISTS_DEFAULT_VIEW;
};
