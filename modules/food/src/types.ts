// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  addFoodMealPlanItemRequestSchema,
  createFoodMealRequestSchema,
  moveFoodMealPlanItemRequestSchema,
  setFoodMealPlanNotesRequestSchema,
  setFoodMealPlanItemAssigneesRequestSchema,
  foodMealPlanAccessTypeSchema,
  foodMealPlanAssigneeInputsSchema,
  foodMealPlanAssigneeSchema,
  foodMealPlanMemberAccessSchema,
  foodMealPlanScopeFilterSchema,
  foodMealPlanScopeSchema,
  FoodMemberNutrition,
  updateFoodMealPlanItemRequestSchema,
  MealPlanItemPrepStep,
} from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import type { EventBus } from "@offgrid/event-bus";
import type { CurrentUserId } from "@offgrid/http";
import type { FastifyRequest } from "fastify";
import type { z } from "zod";
import type { ComputedMealVersionNutrition } from "./domain/nutrition/compute-meal-version-nutrition.js";
import type { FOOD_LOCALES } from "./constants.js";

export interface FoodRouteContext {
  readonly db: ModuleDatabase;
  readonly currentUserId: CurrentUserId;
  readonly currentFamilyId: (request: FastifyRequest) => string | null;
}

export interface MealPlanActor {
  readonly userId: string;
  readonly familyId: string | null;
}

export type MealPlanOwner =
  | { readonly userId: string; readonly familyId: null }
  | { readonly userId: null; readonly familyId: string };

export type MealPlanScope = z.infer<typeof foodMealPlanScopeSchema>;

export type MealPlanScopeFilter = z.infer<typeof foodMealPlanScopeFilterSchema>;

export type MealPlanAccessType = z.infer<typeof foodMealPlanAccessTypeSchema>;

export type MealPlanAccessLevel = MealPlanAccessType | "none";

export interface MealPlanMembership {
  readonly isMember: boolean;
  readonly isAdmin: boolean;
  readonly accessType: MealPlanAccessType | null;
}

export type MealPlanMemberAccess = z.infer<typeof foodMealPlanMemberAccessSchema>;

export type MealPlanAssigneeInput = z.infer<typeof foodMealPlanAssigneeInputsSchema>[number];

export interface MealPlanAssigneeRow {
  readonly memberUserId: string;
  readonly servings: { toNumber(): number } | null;
}

export type MealPlanAssigneeRecord = z.infer<typeof foodMealPlanAssigneeSchema>;

export interface MealPlanAudience {
  readonly memberIds: readonly string[];
  readonly displayNames: ReadonlyMap<string, string>;
}

export interface FoodSubscriberContext {
  readonly eventBus: EventBus;
  readonly db: ModuleDatabase;
}

export interface UserTimeZoneChange {
  readonly userId: string;
  readonly timeZone: string;
  readonly sourceVersion: number;
}

export interface FoodUnitRecord {
  readonly code: "g" | "ml" | "piece";
  readonly kind: "mass" | "volume" | "count";
}

export type FoodLocale = (typeof FOOD_LOCALES)[number];

export interface LocalizedNameRow {
  readonly locale: string;
  readonly name: string;
}

export interface NutrientRow {
  readonly code: string;
  readonly nutrientGroup: string;
  readonly unit: string;
  readonly translations: readonly LocalizedNameRow[];
}

export interface CodedNameRow {
  readonly code: string;
  readonly translations: readonly LocalizedNameRow[];
}

export interface NutrientRecord {
  readonly code: string;
  readonly group: "macro" | "micro";
  readonly unit: "kcal" | "g" | "mg" | "ug";
  readonly name: string;
}

export interface CodedNameRecord {
  readonly code: string;
  readonly name: string;
}

export interface CodedNameInsert {
  readonly code: string;
  readonly name: string;
  readonly createdBy: string;
}

export type CreateCodedNameOutcome =
  | { readonly outcome: "created"; readonly value: CodedNameRecord }
  | { readonly outcome: "conflict" }
  | { readonly outcome: "invalid" };

export type IngredientUnit = FoodUnitRecord["code"];

export interface IngredientNutrientValue {
  readonly code: string;
  readonly amount: number;
}

export interface IngredientTranslations {
  readonly en?: string | undefined;
  readonly pl?: string | undefined;
}

export interface IngredientRow {
  readonly id: string;
  readonly name: string;
  readonly nameKey: string;
  readonly categoryCode: string;
  readonly unit: string;
  readonly createdBy: string;
  readonly archivedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
  readonly nutrients: readonly {
    readonly nutrientCode: string;
    readonly amount: { toNumber(): number };
  }[];
  readonly allergens: readonly { readonly allergenCode: string }[];
  readonly dietTypes: readonly { readonly dietTypeCode: string }[];
  readonly translations: readonly LocalizedNameRow[];
}

export interface IngredientRecord {
  readonly id: string;
  readonly name: string;
  readonly categoryCode: string;
  readonly unit: IngredientUnit;
  readonly nutrients: readonly IngredientNutrientValue[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
  readonly translations: IngredientTranslations;
  readonly createdBy: string;
  readonly archivedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
}

export interface IngredientSets {
  readonly nutrients: readonly IngredientNutrientValue[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
  readonly translations: IngredientTranslations;
}

export interface NewIngredient extends IngredientSets {
  readonly name: string;
  readonly categoryCode: string;
  readonly unit: IngredientUnit;
}

export interface IngredientChanges extends Partial<IngredientSets> {
  readonly version: number;
  readonly name?: string | undefined;
  readonly categoryCode?: string | undefined;
}

export interface IngredientInsert extends NewIngredient {
  readonly id: string;
  readonly nameKey: string;
  readonly createdBy: string;
}

export interface IngredientRowFields {
  readonly name?: string | undefined;
  readonly nameKey?: string | undefined;
  readonly categoryCode?: string | undefined;
}

export interface IngredientReferenceCodes {
  readonly categoryCode?: string | undefined;
  readonly nutrientCodes: readonly string[];
  readonly allergenCodes: readonly string[];
  readonly dietTypeCodes: readonly string[];
}

export interface NameCursor {
  readonly nameKey: string;
  readonly id: string;
}

export interface IngredientSearchInput {
  readonly q?: string | undefined;
  readonly category?: string | undefined;
  readonly allergen?: string | undefined;
  readonly dietType?: string | undefined;
  readonly includeArchived: boolean;
  readonly limit: number;
  readonly cursor?: NameCursor | undefined;
}

export interface IngredientPage {
  readonly records: readonly IngredientRecord[];
  readonly nextCursor: string | null;
}

export type MealDifficulty = "easy" | "medium" | "hard";

export interface MealIngredientLine {
  readonly ingredientId: string;
  readonly quantity: number;
  readonly note: string | null;
  readonly optional: boolean;
}

export interface MealStep {
  readonly instruction: string;
  readonly durationMinutes: number | null;
  readonly prepLeadTimeMinutes: number | null;
  readonly prepLabel: string | null;
}

export interface MealImage {
  readonly fileId: string;
  readonly caption: string | null;
}

export interface MealTranslation {
  readonly title: string;
  readonly description: string | null;
}

export interface MealTranslations {
  readonly en?: MealTranslation | undefined;
  readonly pl?: MealTranslation | undefined;
}

export interface MealVersionContent {
  readonly title: string;
  readonly description: string | null;
  readonly servings: number;
  readonly prepMinutes: number | null;
  readonly cookMinutes: number | null;
  readonly difficulty: MealDifficulty | null;
  readonly coverFileId: string | null;
  readonly ingredients: readonly MealIngredientLine[];
  readonly steps: readonly MealStep[];
  readonly images: readonly MealImage[];
  readonly translations: MealTranslations;
}

export interface MealVersionRecord extends MealVersionContent {
  readonly id: string;
  readonly mealId: string;
  readonly versionNumber: number;
  readonly createdAt: Date;
}

export interface MealForkOrigin {
  readonly mealId: string;
  readonly versionNumber: number;
}

export interface MealRecord {
  readonly id: string;
  readonly createdBy: string;
  readonly forkedFrom: MealForkOrigin | null;
  readonly archivedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
  readonly currentVersion: MealVersionRecord;
  readonly typeCodes: readonly string[];
}

export interface MealVersionRow {
  readonly id: string;
  readonly mealId: string;
  readonly versionNumber: number;
  readonly title: string;
  readonly description: string | null;
  readonly servings: number;
  readonly prepMinutes: number | null;
  readonly cookMinutes: number | null;
  readonly difficulty: string | null;
  readonly coverFileId: string | null;
  readonly createdAt: Date;
  readonly ingredients: readonly {
    readonly sortOrder: number;
    readonly ingredientId: string;
    readonly quantity: { toNumber(): number };
    readonly note: string | null;
    readonly optional: boolean;
  }[];
  readonly steps: readonly (MealStep & { readonly sortOrder: number })[];
  readonly images: readonly (MealImage & { readonly sortOrder: number })[];
  readonly translations: readonly {
    readonly locale: string;
    readonly title: string;
    readonly description: string | null;
  }[];
}

export interface MealRow {
  readonly id: string;
  readonly createdBy: string;
  readonly titleKey: string;
  readonly archivedAt: Date | null;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly version: number;
  readonly currentVersion: MealVersionRow;
  readonly forkedFromVersion: MealForkOrigin | null;
  readonly mealTypes: readonly { readonly mealTypeCode: string }[];
}

export interface MealInsert {
  readonly id: string;
  readonly createdBy: string;
  readonly currentVersionId: string;
  readonly forkedFromVersionId: string | null;
  readonly titleKey: string;
}

export interface MealVersionInsert {
  readonly id: string;
  readonly mealId: string;
  readonly versionNumber: number;
  readonly content: MealVersionContent;
}

export interface MealPublishRequest {
  readonly basedOnVersion: number;
  readonly content: MealVersionContent;
}

export interface MealSearchInput {
  readonly q?: string | undefined;
  readonly typeCodes?: readonly string[] | undefined;
  readonly dietTypeCodes?: readonly string[] | undefined;
  readonly excludedAllergenCodes?: readonly string[] | undefined;
  readonly maxPrepMinutes?: number | undefined;
  readonly includeArchived: boolean;
  readonly limit: number;
  readonly cursor?: NameCursor | undefined;
}

export interface MealSearchRecord extends MealRecord {
  readonly nutrition: ComputedMealVersionNutrition;
}

export interface MealPage {
  readonly records: readonly MealSearchRecord[];
  readonly nextCursor: string | null;
}

export type MealRequestBody = z.infer<typeof createFoodMealRequestSchema>;

export type MealPlanFoodType = "breakfast" | "lunch" | "dinner" | "snack";

export type MealPlanItemStatus = "planned" | "cooked" | "skipped";

export interface MealPlanVersionTranslationRow {
  readonly locale: string;
  readonly title: string;
}

export type MealPlanStepRow = Pick<
  MealStep,
  "durationMinutes" | "prepLeadTimeMinutes" | "prepLabel"
> & { readonly sortOrder: number };

export interface MealPlanItemVersionRow {
  readonly id: string;
  readonly mealId: string;
  readonly versionNumber: number;
  readonly title: string;
  readonly servings: number;
  readonly translations: readonly MealPlanVersionTranslationRow[];
  readonly meal: {
    readonly archivedAt: Date | null;
    readonly currentVersion: { readonly versionNumber: number };
  };
}

export interface MealPlanPinnedVersionRow extends MealPlanItemVersionRow {
  readonly steps: readonly MealPlanStepRow[];
}

export interface MealPlanItemRow {
  readonly id: string;
  readonly userId: string | null;
  readonly familyId: string | null;
  readonly assignees: readonly MealPlanAssigneeRow[];
  readonly mealPlanId: string;
  readonly mealVersionId: string;
  readonly foodType: string;
  readonly startTime: Date;
  readonly durationMinutes: number;
  readonly servings: number;
  readonly notes: string | null;
  readonly status: string;
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
  readonly plan: { readonly planDate: Date };
  readonly mealVersion: MealPlanPinnedVersionRow;
}

export interface MealPlanRow {
  readonly id: string;
  readonly userId: string | null;
  readonly familyId: string | null;
  readonly planDate: Date;
  readonly notes: string | null;
  readonly version: number;
  readonly items: readonly MealPlanItemRow[];
}

export interface MealPlanItemRecord {
  readonly id: string;
  readonly owner: MealPlanOwner;
  readonly everyone: boolean;
  readonly assignees: readonly MealPlanAssigneeRecord[];
  readonly assigneeUserIds: readonly string[];
  readonly planId: string;
  readonly planDate: string;
  readonly foodType: MealPlanFoodType;
  readonly startTime: string;
  readonly durationMinutes: number;
  readonly servings: number;
  readonly notes: string | null;
  readonly status: MealPlanItemStatus;
  readonly mealId: string;
  readonly mealVersionId: string;
  readonly versionNumber: number;
  readonly latestVersionNumber: number;
  readonly baseTitle: string;
  readonly translations: readonly MealPlanVersionTranslationRow[];
  readonly prepSteps: readonly MealPlanItemPrepStep[];
  readonly version: number;
  readonly createdAt: Date;
  readonly updatedAt: Date;
}

export interface MealPlanRecord {
  readonly id: string;
  readonly scope: MealPlanScope;
  readonly canEdit: boolean;
  readonly planDate: string;
  readonly notes: string | null;
  readonly version: number;
  readonly items: readonly MealPlanItemRecord[];
}

export interface MealPlanItemInsert {
  readonly id: string;
  readonly mealPlanId: string;
  readonly owner: MealPlanOwner;
  readonly mealVersionId: string;
  readonly foodType: MealPlanFoodType;
  readonly startTime: Date;
  readonly durationMinutes: number;
  readonly servings: number;
  readonly notes: string | null;
  readonly createdBy: string;
}

export interface MealPlanItemUpdate {
  readonly mealPlanId: string;
  readonly mealVersionId: string;
  readonly foodType: MealPlanFoodType;
  readonly startTime: Date;
  readonly durationMinutes: number;
  readonly servings: number;
  readonly notes: string | null;
  readonly status: MealPlanItemStatus;
}

export interface MealPlanInsert {
  readonly id: string;
  readonly owner: MealPlanOwner;
  readonly planDate: Date;
}

export interface MealPlanTimeSlot {
  readonly startTime: string;
  readonly durationMinutes: number;
}

export interface MealPlanMealRow {
  readonly id: string;
  readonly archivedAt: Date | null;
  readonly currentVersion: { readonly versionNumber: number };
}

export type AddMealPlanItemRequest = z.infer<typeof addFoodMealPlanItemRequestSchema>;

export type UpdateMealPlanItemRequest = z.infer<typeof updateFoodMealPlanItemRequestSchema>;

export type MoveMealPlanItemRequest = z.infer<typeof moveFoodMealPlanItemRequestSchema>;

export type SetMealPlanNotesRequest = z.infer<typeof setFoodMealPlanNotesRequestSchema>;

export type SetMealPlanItemAssigneesRequest = z.infer<
  typeof setFoodMealPlanItemAssigneesRequestSchema
>;

export interface MemberNutritionRequest {
  readonly member: string;
  readonly from: string;
  readonly to: string;
  readonly locale: FoodLocale;
}

export interface MemberPlannedMeal {
  readonly date: string;
  readonly itemId: string;
  readonly mealId: string;
  readonly mealVersionId: string;
  readonly versionServings: number;
  readonly foodType: MealPlanFoodType;
  readonly startTime: string;
  readonly title: string;
  readonly servings: number;
}

export interface VersionToRead {
  readonly mealVersionId: string;
  readonly servings: number;
}

export type WithNutrition<Item> = Item & {
  readonly nutrition: ComputedMealVersionNutrition;
};

export interface PlannedMealNutrition extends MemberPlannedMeal {
  readonly nutrition: ComputedMealVersionNutrition;
}

export type MemberNutritionSummary = Omit<FoodMemberNutrition, "member">;

export type NutrientTotal = FoodMemberNutrition["totals"][number];

export type NutritionMeal = FoodMemberNutrition["days"][number]["meals"][number];

export type DietTypeCount = FoodMemberNutrition["dietTypes"][number];
