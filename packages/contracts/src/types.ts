// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { COVER_MEDIA_TYPES } from "./constants.js";
import type { z } from "zod";
import type {
  createFoodMealRequestSchema,
  foodMealSearchQuerySchema,
  publishFoodMealVersionRequestSchema,
} from "./food-meal-schemas.js";
import type {
  createFoodIngredientRequestSchema,
  foodIngredientSearchQuerySchema,
  updateFoodIngredientRequestSchema,
} from "./food-ingredient-schemas.js";
import type {
  addFoodMealPlanItemRequestSchema,
  moveFoodMealPlanItemRequestSchema,
} from "./food-meal-plan-schemas.js";
import type { setFoodMealPlanItemAssigneesRequestSchema } from "./food-meal-plan-assignee-schemas.js";
import type { setFoodMealPlanAccessRequestSchema } from "./food-meal-plan-access-schemas.js";
import type { foodMealPlanScopeFilterSchema } from "./food-meal-plan-scope-schemas.js";
import type {
  foodMemberNutritionQuerySchema,
  foodMemberNutritionSchema,
} from "./food-nutrition-schemas.js";
import type { listTypeSchema } from "./list-type-schema.js";
import type { mealPlanItemEventPayloadV2Schema } from "./meal-plan-item-event-payload-v2-schema.js";
import type { createListCalendarEventRequestSchema } from "./create-list-calendar-event-request-schema.js";
import type { createListRequestSchema } from "./create-list-request-schema.js";
import type { createListShareRequestSchema } from "./create-list-share-request-schema.js";
import type { updateListShareRequestSchema } from "./update-list-share-request-schema.js";
import type { listShareTargetListQuerySchema } from "./list-share-target-list-query-schema.js";
import type { listListQuerySchema } from "./list-list-query-schema.js";
import type { listSearchQuerySchema } from "./list-search-query-schema.js";
import type { listItemSuggestionListQuerySchema } from "./list-item-suggestion-list-query-schema.js";
import type { createListItemRequestSchema } from "./create-list-item-request-schema.js";
import type { updateListRequestSchema } from "./update-list-request-schema.js";
import type { updateListItemRequestSchema } from "./update-list-item-request-schema.js";
import type { setListItemCheckedRequestSchema } from "./set-list-item-checked-request-schema.js";
import type { notificationCategorySchema } from "./notification-category-schema.js";
import type { notificationTypeSchema } from "./notification-type-schema.js";
import type { notificationSchema } from "./notification-schema.js";
import type { streamSignalSchema } from "./notification-stream-signal-schema.js";
import type { createNoteFolderRequestSchema } from "./create-note-folder-request-schema.js";
import type { moveNoteFolderRequestSchema } from "./move-note-folder-request-schema.js";
import type { moveNoteRequestSchema } from "./move-note-request-schema.js";
import type { renameNoteFolderRequestSchema } from "./rename-note-folder-request-schema.js";
import type { eventEnvelopeSchema } from "./event-envelope-schema.js";
import type { accessGroupIdSchema } from "./access-group-id-schema.js";
import type { emailCodeRequestSchema } from "./email-code-request-schema.js";
import type { errorResponseSchema } from "./error-response-schema.js";
import type { passwordRecoveryOptionsSchema } from "./password-recovery-options-schema.js";
import type { createNoteRequestSchema } from "./create-note-request-schema.js";
import type { createNoteShareRequestSchema } from "./create-note-share-request-schema.js";
import type { updateNoteRequestSchema } from "./update-note-request-schema.js";
import type { toggleNoteTodoRequestSchema } from "./toggle-note-todo-request-schema.js";
import type { setNoteTodoRequestSchema } from "./set-note-todo-request-schema.js";
import type { updateNoteShareRequestSchema } from "./update-note-share-request-schema.js";
import type { passwordRecoveryRequestSchema } from "./password-recovery-request-schema.js";
import type { passwordResetRequestSchema } from "./password-reset-request-schema.js";
import type { adminUserSchema } from "./admin-user-schema.js";
import type { mailSettingsRequestSchema } from "./mail-settings-request-schema.js";
import type { instanceSettingsUpdateSchema } from "./instance-settings-update-schema.js";
import type { createCalendarRequestSchema } from "./create-calendar-request-schema.js";
import type { createCrossEntityLinkRequestSchema } from "./create-cross-entity-link-request-schema.js";
import type { linkableEntityTypeSchema } from "./linkable-entity-type-schema.js";
import type { updateCalendarRequestSchema } from "./update-calendar-request-schema.js";
import type { familyIdSchema } from "./family-id-schema.js";
import type { timestampSchema } from "./timestamp-schema.js";
import type { userIdSchema } from "./user-id-schema.js";
import type { createCalendarEventRequestSchema } from "./create-calendar-event-request-schema.js";
import type { updateCalendarEventRequestSchema } from "./update-calendar-event-request-schema.js";
import type { calendarTimeZoneSchema } from "./calendar-time-zone-response-schema.js";
import type { calendarEventSchema } from "./calendar-event-schema.js";
import type { releaseManifestSchema } from "./release-manifest-schema.js";
import type { MAIL_PRESETS, MAIL_PROVIDERS, MAIL_SECURITY } from "./constants.js";
import type { createFolderRequestSchema } from "./create-folder-request-schema.js";
import type { renameFileRequestSchema } from "./rename-file-request-schema.js";
import type { moveFileRequestSchema } from "./move-file-request-schema.js";
import type { createUploadRequestSchema } from "./create-upload-request-schema.js";
import type { listItemSuggestionSchema } from "./list-item-suggestion-schema.js";

export type FamilyId = z.infer<typeof familyIdSchema>;
export type UserId = z.infer<typeof userIdSchema>;
export type AccessGroupId = z.infer<typeof accessGroupIdSchema>;
export type Timestamp = z.infer<typeof timestampSchema>;
export type ErrorResponse = z.infer<typeof errorResponseSchema>;
export type PasswordRecoveryRequest = z.infer<typeof passwordRecoveryRequestSchema>;
export type PasswordResetRequest = z.infer<typeof passwordResetRequestSchema>;
export type EmailCodeRequest = z.infer<typeof emailCodeRequestSchema>;

export type ZonedParts = {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly second: number;
};
export type PasswordRecoveryOptions = z.infer<typeof passwordRecoveryOptionsSchema>;
export type AdminUser = z.infer<typeof adminUserSchema>;
export type MailSettingsRequest = z.infer<typeof mailSettingsRequestSchema>;
export type InstanceSettingsUpdate = z.infer<typeof instanceSettingsUpdateSchema>;
export type CreateCalendarRequest = z.infer<typeof createCalendarRequestSchema>;
export type CreateCrossEntityLinkRequest = z.infer<typeof createCrossEntityLinkRequestSchema>;
export type LinkableEntityType = z.infer<typeof linkableEntityTypeSchema>;
export type UpdateCalendarRequest = z.infer<typeof updateCalendarRequestSchema>;
export type NewCalendarEventInput = z.infer<typeof createCalendarEventRequestSchema>;
export type CalendarEventUpdateInput = z.infer<typeof updateCalendarEventRequestSchema>;
export type TimeZoneSetting = z.infer<typeof calendarTimeZoneSchema>;
export type CalendarEventResponse = z.input<typeof calendarEventSchema>;

export type CreateFolderRequest = z.infer<typeof createFolderRequestSchema>;
export type RenameFileRequest = z.infer<typeof renameFileRequestSchema>;
export type MoveFileRequest = z.infer<typeof moveFileRequestSchema>;
export type CreateUploadRequest = z.infer<typeof createUploadRequestSchema>;

export type MailProvider = (typeof MAIL_PROVIDERS)[number];

export type MailSecurity = (typeof MAIL_SECURITY)[number];

export type MailServerPreset = (typeof MAIL_PRESETS)[keyof typeof MAIL_PRESETS];

export interface EventDefinition<
  Name extends string = string,
  Version extends number = number,
  Payload extends z.ZodType = z.ZodType,
> {
  readonly name: Name;
  readonly version: Version;
  readonly schema: Payload;
  readonly envelope: ReturnType<typeof eventEnvelopeSchema<Name, Version, Payload>>;
}

export type AnyEventDefinition = EventDefinition;

export interface ReleasedEvent {
  version: number;
  schema: unknown;
}

export type EventSchemas = Record<string, ReleasedEvent>;

export interface ContractComparison {
  changed: string[];
  missing: string[];
  added: string[];
}

export type ReleaseManifest = z.infer<typeof releaseManifestSchema>;

export type NotificationCategory = z.infer<typeof notificationCategorySchema>;
export type NotificationType = z.infer<typeof notificationTypeSchema>;
export type Notice = z.infer<typeof notificationSchema>;
export type StreamSignal = z.infer<typeof streamSignalSchema>;

export type CreateNoteRequest = z.input<typeof createNoteRequestSchema>;
export type UpdateNoteRequest = z.input<typeof updateNoteRequestSchema>;
export type ToggleNoteTodoRequest = z.input<typeof toggleNoteTodoRequestSchema>;
export type CreateNoteShareRequest = z.input<typeof createNoteShareRequestSchema>;
export type UpdateNoteShareRequest = z.input<typeof updateNoteShareRequestSchema>;
export type MoveNoteRequest = z.input<typeof moveNoteRequestSchema>;
export type SetNoteTodoRequest = z.input<typeof setNoteTodoRequestSchema>;
export type CreateNoteFolderRequest = z.input<typeof createNoteFolderRequestSchema>;
export type RenameNoteFolderRequest = z.input<typeof renameNoteFolderRequestSchema>;
export type MoveNoteFolderRequest = z.input<typeof moveNoteFolderRequestSchema>;

export type ListType = z.infer<typeof listTypeSchema>;
export type CreateListRequest = z.input<typeof createListRequestSchema>;
export type CreateListShareRequest = z.input<typeof createListShareRequestSchema>;

export type CreateListCalendarEventRequest = z.input<typeof createListCalendarEventRequestSchema>;
export type UpdateListShareRequest = z.input<typeof updateListShareRequestSchema>;
export type ListShareTargetListQuery = z.input<typeof listShareTargetListQuerySchema>;

export type ListListQuery = z.input<typeof listListQuerySchema>;
export type ListSearchQuery = z.input<typeof listSearchQuerySchema>;
export type ListItemSuggestionListQuery = z.input<typeof listItemSuggestionListQuerySchema>;
export type UpdateListRequest = z.input<typeof updateListRequestSchema>;
export type CreateListItemRequest = z.input<typeof createListItemRequestSchema>;
export type UpdateListItemRequest = z.input<typeof updateListItemRequestSchema>;
export type SetListItemCheckedRequest = z.input<typeof setListItemCheckedRequestSchema>;

export type CreateFoodIngredientRequest = z.input<typeof createFoodIngredientRequestSchema>;
export type UpdateFoodIngredientRequest = z.input<typeof updateFoodIngredientRequestSchema>;
export type FoodIngredientSearchQuery = z.input<typeof foodIngredientSearchQuerySchema>;
export type CreateFoodMealRequest = z.input<typeof createFoodMealRequestSchema>;
export type PublishFoodMealVersionRequest = z.input<typeof publishFoodMealVersionRequestSchema>;

export type AddFoodMealPlanItemRequest = z.input<typeof addFoodMealPlanItemRequestSchema>;
export type MoveFoodMealPlanItemRequest = z.input<typeof moveFoodMealPlanItemRequestSchema>;
export type SetFoodMealPlanItemAssigneesRequest = z.input<
  typeof setFoodMealPlanItemAssigneesRequestSchema
>;
export type SetFoodMealPlanAccessRequest = z.input<typeof setFoodMealPlanAccessRequestSchema>;
export type FoodMealPlanScopeFilter = z.infer<typeof foodMealPlanScopeFilterSchema>;
export type FoodMealSearchQuery = z.input<typeof foodMealSearchQuerySchema>;
export type FoodMemberNutritionQuery = z.input<typeof foodMemberNutritionQuerySchema>;
export type FoodMemberNutrition = z.infer<typeof foodMemberNutritionSchema>;
export type ListItemSuggestion = z.infer<typeof listItemSuggestionSchema>;

export type CoverMediaType = (typeof COVER_MEDIA_TYPES)[number];

export type MealPlanItemPrepStep = z.infer<
  typeof mealPlanItemEventPayloadV2Schema
>["prepSteps"][number];
