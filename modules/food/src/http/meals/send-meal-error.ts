// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import { MealArchivedError } from "../../application/errors/meal-archived-error.js";
import { MealForbiddenError } from "../../application/errors/meal-forbidden-error.js";
import { MealIngredientUnusableError } from "../../application/errors/meal-ingredient-unusable-error.js";
import { MealNotFoundError } from "../../application/errors/meal-not-found-error.js";
import { MealVersionConflictError } from "../../application/errors/meal-version-conflict-error.js";
import { MealVersionNotFoundError } from "../../application/errors/meal-version-not-found-error.js";
import { UnknownMealTypeError } from "../../application/errors/unknown-meal-type-error.js";

export const sendMealError = (reply: FastifyReply, error: unknown) => {
  if (error instanceof MealNotFoundError || error instanceof MealVersionNotFoundError) {
    return sendNotFound(reply);
  }
  if (error instanceof MealForbiddenError) {
    return sendError(reply, 403, "FORBIDDEN", "Only the creator of the meal may change it.");
  }
  if (error instanceof MealVersionConflictError) {
    return reply.code(409).send({
      code: "VERSION_CONFLICT",
      message: "The meal has a newer version than the one the request is based on.",
      currentVersion: error.currentVersion,
    });
  }
  if (error instanceof MealArchivedError) {
    return sendError(reply, 409, "CONFLICT", "An archived meal cannot get a new version.");
  }
  if (error instanceof UnknownMealTypeError) {
    return sendError(reply, 400, "VALIDATION_FAILED", "A meal type code is not in the list.");
  }
  if (error instanceof MealIngredientUnusableError) {
    return sendError(
      reply,
      400,
      "VALIDATION_FAILED",
      "An ingredient of the meal does not exist or is archived.",
    );
  }
  throw error;
};
