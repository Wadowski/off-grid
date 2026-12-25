// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  CreateListCalendarEventRequest,
  CreateListItemRequest,
  CreateListRequest,
  CreateListShareRequest,
  ListListQuery,
  ListSearchQuery,
  ListItemSuggestionListQuery,
  ListShareTargetListQuery,
  UpdateListItemRequest,
  UpdateListRequest,
  UpdateListShareRequest,
} from "@offgrid/contracts";
import {
  listCalendarEventSchema,
  listCountsSchema,
  listItemPageSchema,
  listItemSchema,
  listItemSuggestionPageSchema,
  listMentionableListSchema,
  listPageSchema,
  listSchema,
  listShareListSchema,
  listShareSchema,
  listSearchPageSchema,
  listShareTargetListSchema,
  listsRoutes,
  sharedListsGroupListSchema,
} from "@offgrid/contracts";
import { FAMILY_HEADER } from "./constants.js";
import { fillRoute } from "./fill-route.js";
import { withNoteListQuery } from "./with-note-list-query.js";
import type { ApiClient } from "./types.js";

const familyHeaders = (familyId?: string): Record<string, string> | undefined =>
  familyId === undefined ? undefined : { [FAMILY_HEADER]: familyId };

const listRoute = (listId: string, route: string): string => fillRoute(route, { id: listId });

const itemRoute = (itemId: string, route: string): string => fillRoute(route, { itemId });

const listShareRoute = (listId: string, sharedWithUserId: string): string =>
  fillRoute(listsRoutes.listShare, { id: listId, sharedWithUserId });

export const createListsClient = (client: ApiClient) => ({
  listLists: async (query: ListListQuery = {}, familyId?: string, signal?: AbortSignal) =>
    listPageSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(listsRoutes.lists, query),
        undefined,
        familyHeaders(familyId),
        signal,
      ),
    ),

  countLists: async (familyId?: string, signal?: AbortSignal) =>
    listCountsSchema.parse(
      await client.request(
        "GET",
        listsRoutes.listCounts,
        undefined,
        familyHeaders(familyId),
        signal,
      ),
    ),

  createList: async (input: CreateListRequest, familyId?: string) =>
    listSchema.parse(
      await client.request(
        "POST",
        listsRoutes.lists,
        input,
        familyHeaders(input.scope === "family" ? familyId : undefined),
      ),
    ),

  updateList: async (listId: string, input: UpdateListRequest, familyId?: string) =>
    listSchema.parse(
      await client.request(
        "PATCH",
        listRoute(listId, listsRoutes.list),
        input,
        familyHeaders(familyId),
      ),
    ),

  trashList: async (listId: string, familyId?: string) =>
    listSchema.parse(
      await client.request(
        "DELETE",
        listRoute(listId, listsRoutes.list),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  listListMentionables: async (listId: string, familyId?: string) =>
    listMentionableListSchema.parse(
      await client.request(
        "GET",
        listRoute(listId, listsRoutes.listMentionables),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  restoreList: async (listId: string, familyId?: string) =>
    listSchema.parse(
      await client.request(
        "POST",
        listRoute(listId, listsRoutes.restoreList),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  getList: async (listId: string, familyId?: string) =>
    listSchema.parse(
      await client.request(
        "GET",
        listRoute(listId, listsRoutes.list),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  listListShares: async (listId: string, familyId?: string) =>
    listShareListSchema.parse(
      await client.request(
        "GET",
        listRoute(listId, listsRoutes.listShares),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  shareList: async (listId: string, input: CreateListShareRequest, familyId?: string) =>
    listShareSchema.parse(
      await client.request(
        "POST",
        listRoute(listId, listsRoutes.listShares),
        input,
        familyHeaders(familyId),
      ),
    ),

  updateListShare: async (
    listId: string,
    sharedWithUserId: string,
    input: UpdateListShareRequest,
    familyId?: string,
  ) =>
    listShareSchema.parse(
      await client.request(
        "PATCH",
        listShareRoute(listId, sharedWithUserId),
        input,
        familyHeaders(familyId),
      ),
    ),

  removeListShare: async (
    listId: string,
    sharedWithUserId: string,
    familyId?: string,
  ): Promise<void> => {
    await client.request(
      "DELETE",
      listShareRoute(listId, sharedWithUserId),
      undefined,
      familyHeaders(familyId),
    );
  },

  listSharedWithMeLists: async (familyId?: string) =>
    sharedListsGroupListSchema.parse(
      await client.request(
        "GET",
        listsRoutes.sharedWithMeLists,
        undefined,
        familyHeaders(familyId),
      ),
    ),

  listListShareTargets: async (options: ListShareTargetListQuery = {}, familyId?: string) =>
    listShareTargetListSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(listsRoutes.listShareTargets, options),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  searchLists: async (query: ListSearchQuery, signal?: AbortSignal) =>
    listSearchPageSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(listsRoutes.searchLists, query),
        undefined,
        undefined,
        signal,
      ),
    ),

  createListCalendarEvent: async (
    listId: string,
    input: CreateListCalendarEventRequest,
    familyId?: string,
  ) =>
    listCalendarEventSchema.parse(
      await client.request(
        "POST",
        listRoute(listId, listsRoutes.listCalendarEvent),
        input,
        familyHeaders(familyId),
      ),
    ),

  listItemSuggestions: async (
    listId: string,
    query: ListItemSuggestionListQuery,
    familyId?: string,
  ) =>
    listItemSuggestionPageSchema.parse(
      await client.request(
        "GET",
        withNoteListQuery(listRoute(listId, listsRoutes.listItemSuggestions), query),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  listListItems: async (listId: string, familyId?: string) =>
    listItemPageSchema.parse(
      await client.request(
        "GET",
        listRoute(listId, listsRoutes.listItems),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  createListItem: async (listId: string, input: CreateListItemRequest, familyId?: string) =>
    listItemSchema.parse(
      await client.request(
        "POST",
        listRoute(listId, listsRoutes.listItems),
        input,
        familyHeaders(familyId),
      ),
    ),

  updateListItem: async (itemId: string, input: UpdateListItemRequest, familyId?: string) =>
    listItemSchema.parse(
      await client.request(
        "PATCH",
        itemRoute(itemId, listsRoutes.listItem),
        input,
        familyHeaders(familyId),
      ),
    ),

  setListItemChecked: async (
    itemId: string,
    checked: boolean,
    expectedVersion: number,
    familyId?: string,
  ) =>
    listItemSchema.parse(
      await client.request(
        checked ? "POST" : "DELETE",
        itemRoute(itemId, listsRoutes.listItemCheck),
        { expectedVersion },
        familyHeaders(familyId),
      ),
    ),

  trashListItem: async (itemId: string, familyId?: string) =>
    listItemSchema.parse(
      await client.request(
        "DELETE",
        itemRoute(itemId, listsRoutes.listItem),
        undefined,
        familyHeaders(familyId),
      ),
    ),

  restoreListItem: async (itemId: string, familyId?: string) =>
    listItemSchema.parse(
      await client.request(
        "POST",
        itemRoute(itemId, listsRoutes.restoreListItem),
        undefined,
        familyHeaders(familyId),
      ),
    ),
});
