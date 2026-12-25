// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { jsonContent } from "./json-content.js";
import { listItemSuggestionListQuerySchema } from "./list-item-suggestion-list-query-schema.js";
import { listListQuerySchema } from "./list-list-query-schema.js";
import { listItemParamsSchema } from "./list-item-params-schema.js";
import { listParamsSchema } from "./list-params-schema.js";
import { listShareParamsSchema } from "./list-share-params-schema.js";
import { listSearchQuerySchema } from "./list-search-query-schema.js";
import { listShareTargetListQuerySchema } from "./list-share-target-list-query-schema.js";
import { listsRoutes } from "./lists-routes.js";
import { toOpenApiPath } from "./open-api-path.js";

const errorContent = jsonContent("ErrorResponse");
const listItemSuggestionPageContent = jsonContent("ListItemSuggestionPage");
const listShareContent = jsonContent("ListShare");
const listShareListContent = jsonContent("ListShareList");
const listShareTargetListContent = jsonContent("ListShareTargetList");
const sharedListsGroupListContent = jsonContent("SharedListsGroupList");
const listSearchPageContent = jsonContent("ListSearchPage");
const listCalendarEventContent = jsonContent("ListCalendarEvent");
const listPageContent = jsonContent("ListPage");
const listMentionableListContent = jsonContent("ListMentionableList");
const listContent = jsonContent("List");
const listCountsContent = jsonContent("ListCounts");
const listItemContent = jsonContent("ListItem");
const listItemPageContent = jsonContent("ListItemPage");
const conflict = {
  description:
    "VERSION_CONFLICT: the item changed since expectedVersion. The response gives currentVersion; nothing is changed.",
  content: errorContent,
};
const invalidListItem = {
  description:
    "VALIDATION_FAILED: the status is not a status of this list type, or the assignee cannot see this list. Nothing is changed.",
  content: errorContent,
};

const unauthenticated = {
  description: "UNAUTHENTICATED: the request has no signed-in person.",
  content: errorContent,
};

const validationFailed = {
  description:
    "VALIDATION_FAILED: a path parameter, query value or body does not match the request schema. A share target that is refused (unknown, inactive, the caller, the owner, or a member of the owning family) is refused with this code and one fixed message.",
  content: errorContent,
};

const notFound = {
  description: "NOT_FOUND: the list does not exist or the person cannot see it.",
  content: errorContent,
};

const forbidden = {
  description:
    "FORBIDDEN: the list is visible to the person, but the action needs more access than they have.",
  content: errorContent,
};

const itemIdParameter = {
  name: "itemId",
  in: "path",
  required: true,
  schema: z.toJSONSchema(listItemParamsSchema.shape.itemId),
};

const listIdParameter = {
  name: "id",
  in: "path",
  required: true,
  schema: z.toJSONSchema(listParamsSchema.shape.id),
};

const sharedWithUserIdParameter = {
  name: "sharedWithUserId",
  in: "path",
  required: true,
  schema: z.toJSONSchema(listShareParamsSchema.shape.sharedWithUserId),
};

const shareTargetParameters = [
  {
    name: "query",
    in: "query",
    required: false,
    description: "Text to match against display names, at most 100 characters.",
    schema: z.toJSONSchema(listShareTargetListQuerySchema.shape.query.unwrap()),
  },
  {
    name: "cursor",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listShareTargetListQuerySchema.shape.cursor.unwrap()),
  },
  {
    name: "limit",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listShareTargetListQuerySchema.shape.limit),
  },
];

const itemSuggestionParameters = [
  listIdParameter,
  {
    name: "q",
    in: "query",
    required: true,
    description: "Text to match against item text, 1 to 100 characters.",
    schema: z.toJSONSchema(listItemSuggestionListQuerySchema.shape.q),
  },
  {
    name: "limit",
    in: "query",
    required: false,
    description: "Suggestions per page, 1 to 50, default 10.",
    schema: z.toJSONSchema(listItemSuggestionListQuerySchema.shape.limit),
  },
  {
    name: "cursor",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listItemSuggestionListQuerySchema.shape.cursor.unwrap()),
  },
];

const listListParameters = [
  {
    name: "q",
    in: "query",
    required: false,
    description: "Text to find in list titles, 1 to 100 characters.",
    schema: z.toJSONSchema(listListQuerySchema.shape.q.unwrap()),
  },
  {
    name: "sort",
    in: "query",
    required: false,
    description: "Sort by update time, creation time or title. Default: updated.",
    schema: z.toJSONSchema(listListQuerySchema.shape.sort),
  },
  {
    name: "direction",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listListQuerySchema.shape.direction),
  },
  {
    name: "scope",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listListQuerySchema.shape.scope.unwrap()),
  },
  {
    name: "familyId",
    in: "query",
    required: false,
    description: "Only the lists of this family, when the person belongs to it.",
    schema: z.toJSONSchema(listListQuerySchema.shape.familyId.unwrap()),
  },
  {
    name: "listType",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listListQuerySchema.shape.listType.unwrap()),
  },
  {
    name: "archived",
    in: "query",
    required: false,
    schema: { type: "boolean", default: false },
  },
  {
    name: "trashed",
    in: "query",
    required: false,
    description: "List the trashed lists instead of the live ones.",
    schema: { type: "boolean", default: false },
  },
  {
    name: "cursor",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listListQuerySchema.shape.cursor.unwrap()),
  },
  {
    name: "limit",
    in: "query",
    required: false,
    schema: z.toJSONSchema(listListQuerySchema.shape.limit),
  },
];

export const listsOpenApiPaths = {
  [toOpenApiPath(listsRoutes.list)]: {
    get: {
      operationId: "getList",
      summary: "Read one live or trashed list the signed-in person can see",
      parameters: [listIdParameter],
      responses: {
        "200": { description: "The list.", content: listContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listItems)]: {
    get: {
      operationId: "listListItems",
      summary:
        "List the live items of a live list the signed-in person can see, open items by position, then the checked items",
      parameters: [listIdParameter],
      responses: {
        "200": { description: "The items of the list.", content: listItemPageContent },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
    post: {
      operationId: "createListItem",
      summary: "Add an item to a live list the signed-in person can edit",
      parameters: [listIdParameter],
      requestBody: { required: true, content: jsonContent("CreateListItemRequest") },
      responses: {
        "201": { description: "The created item.", content: listItemContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "422": invalidListItem,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listItem)]: {
    patch: {
      operationId: "updateListItem",
      summary: "Change the text, status or assignee of a live item, checked by version",
      parameters: [itemIdParameter],
      requestBody: { required: true, content: jsonContent("UpdateListItemRequest") },
      responses: {
        "200": { description: "The changed item.", content: listItemContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": conflict,
        "422": invalidListItem,
      },
    },
    delete: {
      operationId: "trashListItem",
      summary: "Move a live item to the trash, for the owner or a member of the owning family",
      parameters: [itemIdParameter],
      responses: {
        "200": { description: "The trashed item.", content: listItemContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listItemCheck)]: {
    post: {
      operationId: "checkListItem",
      summary: "Check a live item, which sets the done status of its list type",
      parameters: [itemIdParameter],
      requestBody: { required: true, content: jsonContent("SetListItemCheckedRequest") },
      responses: {
        "200": { description: "The checked item.", content: listItemContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": conflict,
        "422": invalidListItem,
      },
    },
    delete: {
      operationId: "uncheckListItem",
      summary: "Uncheck a live item, which sets the open status of its list type",
      parameters: [itemIdParameter],
      requestBody: { required: true, content: jsonContent("SetListItemCheckedRequest") },
      responses: {
        "200": { description: "The unchecked item.", content: listItemContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
        "409": conflict,
        "422": invalidListItem,
      },
    },
  },
  [toOpenApiPath(listsRoutes.restoreListItem)]: {
    post: {
      operationId: "restoreListItem",
      summary:
        "Restore a trashed item whose list is live, for the owner or a member of the owning family",
      parameters: [itemIdParameter],
      responses: {
        "200": { description: "The restored item.", content: listItemContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listMentionables)]: {
    get: {
      operationId: "listListMentionables",
      summary: "List the people who can be mentioned in a list the signed-in person can edit",
      parameters: [listIdParameter],
      responses: {
        "200": {
          description: "The display names of the people who can see the list, without the caller.",
          content: listMentionableListContent,
        },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listCalendarEvent)]: {
    post: {
      operationId: "createListCalendarEvent",
      summary:
        "Create a calendar event from a shopping list and link the event to the list. A failed link removes the event again.",
      parameters: [listIdParameter],
      requestBody: { required: true, content: jsonContent("CreateListCalendarEventRequest") },
      responses: {
        "201": {
          description: "The created event and the link between it and the list.",
          content: listCalendarEventContent,
        },
        "400": validationFailed,
        "401": unauthenticated,
        "403": {
          description:
            "FORBIDDEN: the list is visible to the person with view access only, or the link is refused. No event is created.",
          content: errorContent,
        },
        "404": {
          description:
            "NOT_FOUND: the list does not exist, is in the trash or the person cannot see it, or the calendar does not exist or the person cannot see it. Nothing is created.",
          content: errorContent,
        },
        "422": {
          description: "VALIDATION_FAILED: the list is not a shopping list. Nothing is created.",
          content: errorContent,
        },
        "502": {
          description:
            "LIST_EVENT_LINK_FAILED: the event could not be linked to the list. The event was removed again, or, if removing it also failed, it is left in the calendar and logged by id.",
          content: errorContent,
        },
      },
    },
  },
  [toOpenApiPath(listsRoutes.lists)]: {
    get: {
      operationId: "listLists",
      summary: "List the lists the signed-in person can manage, with item and share counts",
      parameters: listListParameters,
      responses: {
        "200": { description: "One page of lists.", content: listPageContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listCounts)]: {
    get: {
      operationId: "countLists",
      summary: "Count the lists of the signed-in person for each collection",
      responses: {
        "200": { description: "The counts.", content: listCountsContent },
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(listsRoutes.restoreList)]: {
    post: {
      operationId: "restoreList",
      summary: "Restore a trashed list",
      parameters: [listIdParameter],
      responses: {
        "200": { description: "The restored list.", content: listContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listShares)]: {
    get: {
      operationId: "listListShares",
      summary: "List the shares of a list for the people who may manage them",
      parameters: [listIdParameter],
      responses: {
        "200": {
          description: "The shares with the display names of the sharees.",
          content: listShareListContent,
        },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
    post: {
      operationId: "shareList",
      summary: "Share a list with an active person as view or edit",
      parameters: [listIdParameter],
      requestBody: { required: true, content: jsonContent("CreateListShareRequest") },
      responses: {
        "201": { description: "The share.", content: listShareContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listShare)]: {
    patch: {
      operationId: "updateListShare",
      summary: "Change the access of a share between view and edit",
      parameters: [listIdParameter, sharedWithUserIdParameter],
      requestBody: { required: true, content: jsonContent("UpdateListShareRequest") },
      responses: {
        "200": { description: "The changed share.", content: listShareContent },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
    delete: {
      operationId: "removeListShare",
      summary: "Remove a share, or leave a list shared with the signed-in person",
      parameters: [listIdParameter, sharedWithUserIdParameter],
      responses: {
        "204": { description: "The share was removed." },
        "400": validationFailed,
        "401": unauthenticated,
        "403": forbidden,
        "404": notFound,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listShareTargets)]: {
    get: {
      operationId: "listListShareTargets",
      summary: "List the people the signed-in person can share a list with",
      parameters: shareTargetParameters,
      responses: {
        "200": { description: "One page of people.", content: listShareTargetListContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(listsRoutes.sharedWithMeLists)]: {
    get: {
      operationId: "listSharedWithMeLists",
      summary: "List the live lists shared with the signed-in person, grouped by the sharer",
      responses: {
        "200": { description: "The groups.", content: sharedListsGroupListContent },
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(listsRoutes.searchLists)]: {
    get: {
      operationId: "searchLists",
      summary: "Search the list titles and item texts the signed-in person can see",
      parameters: [
        {
          name: "q",
          in: "query",
          required: true,
          description: "Text to find in list titles and item texts, 1 to 200 characters.",
          schema: z.toJSONSchema(listSearchQuerySchema.shape.q),
        },
        {
          name: "limit",
          in: "query",
          required: false,
          schema: z.toJSONSchema(listSearchQuerySchema.shape.limit),
        },
      ],
      responses: {
        "200": { description: "The list and item matches.", content: listSearchPageContent },
        "400": validationFailed,
        "401": unauthenticated,
      },
    },
  },
  [toOpenApiPath(listsRoutes.listItemSuggestions)]: {
    get: {
      operationId: "listListItemSuggestions",
      summary:
        "Suggest item texts from the lists of the same type that the signed-in person can see",
      parameters: itemSuggestionParameters,
      responses: {
        "200": {
          description:
            "One page of suggestions, best first. The text of the lists they come from is not shown.",
          content: listItemSuggestionPageContent,
        },
        "400": validationFailed,
        "401": unauthenticated,
        "404": notFound,
      },
    },
  },
};
