// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LISTS_DEFAULT_VIEW } from "./constants.js";
import type { ListsRouteParams, ListsSelection } from "./types.js";

export const toListsSelection = ({ view, listId }: ListsRouteParams): ListsSelection => ({
  view: view ?? LISTS_DEFAULT_VIEW,
  listId: listId ?? null,
});
