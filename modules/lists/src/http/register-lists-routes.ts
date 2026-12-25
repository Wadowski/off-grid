// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { ListsRouteContext } from "../types.js";
import { registerCreateListCalendarEvent } from "./calendar-event/register-create-list-calendar-event.js";
import { registerCountLists } from "./lists/register-count-lists.js";
import { registerCreateList } from "./lists/register-create-list.js";
import { registerCreateListItem } from "./items/register-create-list-item.js";
import { registerListListItems } from "./items/register-list-list-items.js";
import { registerRestoreListItem } from "./items/register-restore-list-item.js";
import { registerCheckListItem } from "./items/register-check-list-item.js";
import { registerUncheckListItem } from "./items/register-uncheck-list-item.js";
import { registerTrashListItem } from "./items/register-trash-list-item.js";
import { registerUpdateListItem } from "./items/register-update-list-item.js";
import { registerGetList } from "./lists/register-get-list.js";
import { registerListLists } from "./lists/register-list-lists.js";
import { registerListListMentionables } from "./lists/register-list-list-mentionables.js";
import { registerRestoreList } from "./lists/register-restore-list.js";
import { registerListItemSuggestions } from "./suggestions/register-list-item-suggestions.js";
import { registerListSharesRoutes } from "./shares/register-list-shares-routes.js";
import { registerSearchLists } from "./search/register-search-lists.js";
import { registerTrashList } from "./lists/register-trash-list.js";
import { registerUpdateList } from "./lists/register-update-list.js";

export const registerListsRoutes = (api: FastifyInstance, context: ListsRouteContext): void => {
  registerCreateList(api, context);
  registerCountLists(api, context);
  registerListLists(api, context);
  registerGetList(api, context);
  registerListListMentionables(api, context);
  registerUpdateList(api, context);
  registerTrashList(api, context);
  registerRestoreList(api, context);
  registerListSharesRoutes(api, context);
  registerSearchLists(api, context);
  registerListItemSuggestions(api, context);
  registerListListItems(api, context);
  registerCreateListItem(api, context);
  registerUpdateListItem(api, context);
  registerCheckListItem(api, context);
  registerUncheckListItem(api, context);
  registerTrashListItem(api, context);
  registerRestoreListItem(api, context);
  registerCreateListCalendarEvent(api, context);
};
