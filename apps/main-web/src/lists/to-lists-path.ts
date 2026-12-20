// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LISTS_DEFAULT_VIEW, LISTS_ROUTE_ROOT } from "./constants.js";
import type { ListsPathInput } from "./types.js";

export const toListsPath = ({
  view = LISTS_DEFAULT_VIEW,
  listId = null,
}: ListsPathInput): string => {
  const listPart = listId === null ? "" : `/${encodeURIComponent(listId)}`;
  return `${LISTS_ROUTE_ROOT}/${encodeURIComponent(view)}${listPart}`;
};
