// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { ListsRouteContext } from "../types.js";
import { registerCreateList } from "./lists/register-create-list.js";
import { registerGetList } from "./lists/register-get-list.js";
import { registerListLists } from "./lists/register-list-lists.js";
import { registerRestoreList } from "./lists/register-restore-list.js";
import { registerListSharesRoutes } from "./shares/register-list-shares-routes.js";
import { registerTrashList } from "./lists/register-trash-list.js";
import { registerUpdateList } from "./lists/register-update-list.js";

export const registerListsRoutes = (api: FastifyInstance, context: ListsRouteContext): void => {
  registerCreateList(api, context);
  registerListLists(api, context);
  registerGetList(api, context);
  registerUpdateList(api, context);
  registerTrashList(api, context);
  registerRestoreList(api, context);
  registerListSharesRoutes(api, context);
};
