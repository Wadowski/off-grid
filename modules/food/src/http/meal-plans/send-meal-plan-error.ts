// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import { MealNotFoundError } from "../../application/errors/meal-not-found-error.js";
import { MealPlanItemNotFoundError } from "../../application/errors/meal-plan-item-not-found-error.js";
import { MealPlanMealArchivedError } from "../../application/errors/meal-plan-meal-archived-error.js";
import { MealPlanNotFoundError } from "../../application/errors/meal-plan-not-found-error.js";
import { MealPlanRaceError } from "../../application/errors/meal-plan-race-error.js";
import { MealPlanRevisionConflictError } from "../../application/errors/meal-plan-revision-conflict-error.js";
import { MealPlanVersionUnknownError } from "../../application/errors/meal-plan-version-unknown-error.js";

export const sendMealPlanError = (reply: FastifyReply, error: unknown) => {
  if (
    error instanceof MealNotFoundError ||
    error instanceof MealPlanNotFoundError ||
    error instanceof MealPlanItemNotFoundError
  ) {
    return sendNotFound(reply);
  }
  if (error instanceof MealPlanRevisionConflictError) {
    return reply.code(409).send({
      code: "VERSION_CONFLICT",
      message: "The plan or item has changed since the request was based on it.",
      currentVersion: error.currentVersion,
    });
  }
  if (error instanceof MealPlanMealArchivedError) {
    return sendError(reply, 409, "CONFLICT", "An archived meal cannot be planned or switched to.");
  }
  if (error instanceof MealPlanRaceError) {
    return sendError(reply, 409, "CONFLICT", "The plan for this date was changed. Try again.");
  }
  if (error instanceof MealPlanVersionUnknownError) {
    return sendError(reply, 400, "VALIDATION_FAILED", "The meal has no version with that number.");
  }
  throw error;
};
