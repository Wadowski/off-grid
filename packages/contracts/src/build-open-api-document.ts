// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarOpenApiPaths } from "./calendar-open-api-paths.js";
import { filesOpenApiPaths } from "./files-open-api-paths.js";
import { foodMealOpenApiPaths } from "./food-meal-open-api-paths.js";
import { foodMealPlanOpenApiPaths } from "./food-meal-plan-open-api-paths.js";
import { foodMealTypeOpenApiPaths } from "./food-meal-type-open-api-paths.js";
import { foodNutritionOpenApiPaths } from "./food-nutrition-open-api-paths.js";
import { foodOpenApiPaths } from "./food-open-api-paths.js";
import { listsOpenApiPaths } from "./lists-open-api-paths.js";
import { notesOpenApiPaths } from "./notes-open-api-paths.js";
import { notificationsOpenApiPaths } from "./notifications-open-api-paths.js";
import { openApiComponentSchemas } from "./open-api-component-schemas.js";
import { relationsOpenApiPaths } from "./relations-open-api-paths.js";
import { systemOpenApiPaths } from "./system-open-api-paths.js";
import { z } from "zod";

export const buildOpenApiDocument = () => {
  const schemas: Record<string, unknown> = {};
  for (const [name, schema] of Object.entries(openApiComponentSchemas)) {
    schemas[name] = z.toJSONSchema(schema);
  }
  return {
    openapi: "3.1.0",
    info: { title: "Offgrid API", version: "0.0.0" },
    paths: {
      ...calendarOpenApiPaths,
      ...filesOpenApiPaths,
      ...foodOpenApiPaths,
      ...foodMealOpenApiPaths,
      ...foodMealPlanOpenApiPaths,
      ...foodMealTypeOpenApiPaths,
      ...foodNutritionOpenApiPaths,
      ...notificationsOpenApiPaths,
      ...relationsOpenApiPaths,
      ...systemOpenApiPaths,
      ...notesOpenApiPaths,
      ...listsOpenApiPaths,
    },
    components: { schemas },
  };
};
