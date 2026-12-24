// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  listItemParamsSchema,
  listItemSchema,
  setListItemCheckedRequestSchema,
} from "@offgrid/contracts";
import { sendAccessDenied, sendNotFound, sendValidationFailed, withUser } from "@offgrid/http";
import { setListItemChecked } from "../../application/set-list-item-checked.js";
import { VersionConflictError } from "../../application/errors/version-conflict-error.js";
import type { ListsRouteContext } from "../../types.js";
import { sendListsConflict } from "../lists/send-lists-conflict.js";
import { toActor } from "../lists/to-actor.js";
import { sendInvalidListItem } from "./send-invalid-list-item.js";
import { toListItem } from "./to-list-item.js";

export const toSetListItemCheckedHandler = (context: ListsRouteContext, checked: boolean) =>
  withUser(context.currentUserId, async (request, reply, userId) => {
    const params = listItemParamsSchema.safeParse(request.params);
    if (!params.success) {
      return sendValidationFailed(reply, params.error);
    }
    const body = setListItemCheckedRequestSchema.safeParse(request.body);
    if (!body.success) {
      return sendValidationFailed(reply, body.error);
    }
    try {
      const outcome = await setListItemChecked(
        context.db,
        toActor(context, request, userId),
        params.data.itemId,
        body.data.expectedVersion,
        checked,
      );
      if (outcome.outcome === "not-found") {
        return sendNotFound(reply);
      }
      if (outcome.outcome === "forbidden") {
        return sendAccessDenied(reply);
      }
      if (outcome.outcome === "invalid") {
        return sendInvalidListItem(reply, outcome.reason);
      }
      return reply.send(listItemSchema.parse(toListItem(outcome.value)));
    } catch (error) {
      if (error instanceof VersionConflictError) {
        return sendListsConflict(reply, error.currentVersion);
      }
      throw error;
    }
  });
