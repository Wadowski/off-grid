// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FastifyInstance } from "fastify";
import type { ListsRouteContext } from "../../types.js";
import { toSetListItemCheckedHandler } from "./to-set-list-item-checked-handler.js";

export const registerUncheckListItem = (api: FastifyInstance, context: ListsRouteContext): void => {
  api.delete("/lists/items/:itemId/check", toSetListItemCheckedHandler(context, false));
};
