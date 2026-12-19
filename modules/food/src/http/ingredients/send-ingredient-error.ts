// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import { IngredientArchivedError } from "../../application/errors/ingredient-archived-error.js";
import { IngredientForbiddenError } from "../../application/errors/ingredient-forbidden-error.js";
import { IngredientNotFoundError } from "../../application/errors/ingredient-not-found-error.js";
import { IngredientVersionConflictError } from "../../application/errors/ingredient-version-conflict-error.js";
import { UnknownReferenceError } from "../../application/errors/unknown-reference-error.js";

export const sendIngredientError = (reply: FastifyReply, error: unknown) => {
  if (error instanceof IngredientNotFoundError) {
    return sendNotFound(reply);
  }
  if (error instanceof IngredientForbiddenError) {
    return sendError(reply, 403, "FORBIDDEN", "Only the creator of the ingredient may change it.");
  }
  if (error instanceof IngredientVersionConflictError) {
    return reply.code(409).send({
      code: "VERSION_CONFLICT",
      message: "The ingredient was changed by someone else.",
      currentVersion: error.currentVersion,
    });
  }
  if (error instanceof IngredientArchivedError) {
    return sendError(reply, 409, "CONFLICT", "An archived ingredient cannot be changed.");
  }
  if (error instanceof UnknownReferenceError) {
    return sendError(
      reply,
      400,
      "VALIDATION_FAILED",
      "A category, nutrient, allergen or diet type code is not in the lists.",
    );
  }
  throw error;
};
