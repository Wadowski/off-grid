// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { webListsClient } from "../api/web-api-client.js";
import { LISTS_LIST_PAGE_SIZE } from "./constants.js";
import type { ListsListPage, ListsListRequest } from "./types.js";

export const listListsPage = (
  { options }: ListsListRequest,
  cursor: string | null,
): Promise<ListsListPage> =>
  webListsClient.listLists({
    ...options,
    limit: LISTS_LIST_PAGE_SIZE,
    ...(cursor === null ? {} : { cursor }),
  });
