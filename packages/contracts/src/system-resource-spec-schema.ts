// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";

// A system-managed resource is an entity that a module creates automatically for a user or a
// family because another module needs it (for example the Meal plan calendar). Other modules
// refer to it only by its key and owner, never by its id.
export const SYSTEM_RESOURCE_SCOPES = ["user", "family"] as const;
export const SYSTEM_RESOURCE_ENTITY_TYPES = ["calendar"] as const;

export const systemResourceKeySchema = z
  .string()
  .regex(
    /^[a-z][a-z0-9-]*\.[a-z][a-z0-9-]*$/,
    "Use <module>.<resource>, lowercase, for example food.meal-plan-calendar",
  );

export const systemResourcePolicySchema = z
  .object({
    deletable: z.boolean(),
    renamable: z.boolean(),
    manualItemsAllowed: z.boolean(),
  })
  .strict();

export const systemResourceSpecSchema = z
  .object({
    key: systemResourceKeySchema,
    owningModule: z.string().min(1),
    entityType: z.enum(SYSTEM_RESOURCE_ENTITY_TYPES),
    scope: z.enum(SYSTEM_RESOURCE_SCOPES),
    displayNameKey: z.string().min(1),
    policy: systemResourcePolicySchema,
  })
  .strict();

export type SystemResourceScope = (typeof SYSTEM_RESOURCE_SCOPES)[number];
export type SystemResourcePolicy = z.infer<typeof systemResourcePolicySchema>;
export type SystemResourceSpec = z.infer<typeof systemResourceSpecSchema>;
