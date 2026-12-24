// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { sendError, sendNotFound } from "@offgrid/http";
import type { FastifyReply } from "fastify";
import { MealPlanAdminRequiredError } from "../../application/errors/meal-plan-admin-required-error.js";
import { MealNotFoundError } from "../../application/errors/meal-not-found-error.js";
import { MealPlanAssigneeUnknownError } from "../../application/errors/meal-plan-assignee-unknown-error.js";
import { MealPlanFamilyRequiredError } from "../../application/errors/meal-plan-family-required-error.js";
import { MealPlanForbiddenError } from "../../application/errors/meal-plan-forbidden-error.js";
import { MealPlanMemberNotFoundError } from "../../application/errors/meal-plan-member-not-found-error.js";
import { MealPlanPersonalAssigneesError } from "../../application/errors/meal-plan-personal-assignees-error.js";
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
    error instanceof MealPlanItemNotFoundError ||
    error instanceof MealPlanMemberNotFoundError
  ) {
    return sendNotFound(reply);
  }
  if (error instanceof MealPlanForbiddenError || error instanceof MealPlanAdminRequiredError) {
    return sendError(reply, 403, "FORBIDDEN", error.message);
  }
  if (
    error instanceof MealPlanAssigneeUnknownError ||
    error instanceof MealPlanFamilyRequiredError ||
    error instanceof MealPlanPersonalAssigneesError
  ) {
    return sendError(reply, 400, "VALIDATION_FAILED", error.message);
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
