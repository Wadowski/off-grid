// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ingredientCreatedV1 } from "@offgrid/contracts";
import { rawSqlExecutor, type ModuleTransaction } from "@offgrid/db";
import { publishOwnedEvent } from "@offgrid/event-bus";
import type { IngredientRecord } from "../../types.js";
import { toIngredientEventPayload } from "./to-ingredient-event-payload.js";

export const publishIngredientCreated = (
  tx: ModuleTransaction,
  actorUserId: string,
  ingredient: IngredientRecord,
): Promise<number> =>
  publishOwnedEvent(
    rawSqlExecutor(tx),
    ingredientCreatedV1,
    { userId: actorUserId, familyId: null, sourceVersion: ingredient.version },
    toIngredientEventPayload(ingredient),
  );
