// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ListsListEmptyCopy, ListsListEmptyProps } from "./types.js";

export const LISTS_LIST_EMPTY_COPY: Readonly<
  Record<ListsListEmptyProps["variant"], ListsListEmptyCopy>
> = {
  collection: { titleTextId: "lists.list.empty", hintTextId: "lists.list.emptyHint" },
  trash: { titleTextId: "lists.trash.empty", hintTextId: "lists.trash.emptyHint" },
  shared: { titleTextId: "lists.empty.shared.title", hintTextId: "lists.empty.shared.body" },
  noMatch: { titleTextId: "lists.list.noMatch" },
};
