// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LISTS_LIST_SORT_ORDERS } from "./constants.js";
import { toListsView } from "./to-lists-view.js";
import type { ListsListRequest, ListsSelection, ListsSortValue } from "./types.js";

const toViewOptions = (view: ReturnType<typeof toListsView>) => {
  switch (view?.kind) {
    case "general":
      return { listType: "general" } as const;
    case "shopping":
      return { listType: "shopping" } as const;
    case "personal":
      return { scope: "personal" } as const;
    case "family":
      return { familyId: view.id };
    case "trash":
      return { trashed: "true" } as const;
    default:
      return {};
  }
};

export const toListQuery = (
  selection: ListsSelection,
  filterText: string,
  sort: ListsSortValue,
): ListsListRequest | null => {
  const view = toListsView(selection.view);
  if (view === null || view.kind === "shared") {
    return null;
  }
  const text = filterText.trim();
  const textFilter = text.length === 0 ? LISTS_LIST_SORT_ORDERS[sort] : { q: text };
  return { options: { ...toViewOptions(view), ...textFilter } };
};
