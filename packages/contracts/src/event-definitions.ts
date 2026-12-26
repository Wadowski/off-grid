// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { calendarEventCreatedV1 } from "./calendar-event-created-v1.js";
import { calendarEventGuestInvitedV1 } from "./calendar-event-guest-invited-v1.js";
import { calendarMealPlanReminderDueV1 } from "./calendar-meal-plan-reminder-due-v1.js";
import { calendarReminderDueV1 } from "./calendar-reminder-due-v1.js";
import { calendarEventRemovedV1 } from "./calendar-event-removed-v1.js";
import { calendarEventUpdatedV1 } from "./calendar-event-updated-v1.js";
import { driveCreatedV1 } from "./drive-created-v1.js";
import { fileCreatedV1 } from "./file-created-v1.js";
import { fileRemovedV1 } from "./file-removed-v1.js";
import { fileUpdatedV1 } from "./file-updated-v1.js";
import { ingredientArchivedV1 } from "./ingredient-archived-v1.js";
import { ingredientCreatedV1 } from "./ingredient-created-v1.js";
import { ingredientUpdatedV1 } from "./ingredient-updated-v1.js";
import { mealArchivedV1 } from "./meal-archived-v1.js";
import { mealPlanItemRemovedV1 } from "./meal-plan-item-removed-v1.js";
import { mealPlanItemCreatedV1 } from "./meal-plan-item-created-v1.js";
import { mealPlanItemUpdatedV1 } from "./meal-plan-item-updated-v1.js";
import { mealPlanItemCreatedV2 } from "./meal-plan-item-created-v2.js";
import { mealPlanItemUpdatedV2 } from "./meal-plan-item-updated-v2.js";
import { mealPlanItemCreatedV3 } from "./meal-plan-item-created-v3.js";
import { mealPlanItemUpdatedV3 } from "./meal-plan-item-updated-v3.js";
import { mealPlanItemRemovedV2 } from "./meal-plan-item-removed-v2.js";
import { mealCreatedV1 } from "./meal-created-v1.js";
import { mealTypesChangedV1 } from "./meal-types-changed-v1.js";
import { mealVersionPublishedV1 } from "./meal-version-published-v1.js";
import { listCreatedV1 } from "./list-created-v1.js";
import { listItemCreatedV1 } from "./list-item-created-v1.js";
import { listItemRemovedV1 } from "./list-item-removed-v1.js";
import { listItemUpdatedV1 } from "./list-item-updated-v1.js";
import { listMentionAddedV1 } from "./list-mention-added-v1.js";
import { listRemovedV1 } from "./list-removed-v1.js";
import { listShareAddedV1 } from "./list-share-added-v1.js";
import { listShareRemovedV1 } from "./list-share-removed-v1.js";
import { listUpdatedV1 } from "./list-updated-v1.js";
import { noteCreatedV1 } from "./note-created-v1.js";
import { noteMentionAddedV1 } from "./note-mention-added-v1.js";
import { noteFolderCreatedV1 } from "./note-folder-created-v1.js";
import { noteFolderRemovedV1 } from "./note-folder-removed-v1.js";
import { noteFolderUpdatedV1 } from "./note-folder-updated-v1.js";
import { noteRemovedV1 } from "./note-removed-v1.js";
import { noteShareAddedV1 } from "./note-share-added-v1.js";
import { noteShareRemovedV1 } from "./note-share-removed-v1.js";
import { noteUpdatedV1 } from "./note-updated-v1.js";
import { familyCreatedV1 } from "./family-created-v1.js";
import { familyMemberAddedV1 } from "./family-member-added-v1.js";
import { familyMemberRemovedV1 } from "./family-member-removed-v1.js";
import { familyMemberUpdatedV1 } from "./family-member-updated-v1.js";
import { userCreatedV1 } from "./user-created-v1.js";
import { userProfileUpdatedV1 } from "./user-profile-updated-v1.js";
import { passwordChangedV1 } from "./password-changed-v1.js";
import { recoveryCodeRegeneratedV1 } from "./recovery-code-regenerated-v1.js";
import { userTimeZoneUpdatedV1 } from "./user-time-zone-updated-v1.js";
import { userNotifiedV1 } from "./user-notified-v1.js";
import type { AnyEventDefinition } from "./types.js";

export const eventDefinitions: readonly AnyEventDefinition[] = [
  listCreatedV1,
  listUpdatedV1,
  listRemovedV1,
  listShareAddedV1,
  listShareRemovedV1,
  listItemCreatedV1,
  listItemUpdatedV1,
  listItemRemovedV1,
  listMentionAddedV1,
  driveCreatedV1,
  fileCreatedV1,
  fileUpdatedV1,
  fileRemovedV1,
  noteCreatedV1,
  noteUpdatedV1,
  noteRemovedV1,
  noteShareAddedV1,
  noteMentionAddedV1,
  noteShareRemovedV1,
  noteFolderCreatedV1,
  noteFolderUpdatedV1,
  noteFolderRemovedV1,
  calendarEventCreatedV1,
  calendarEventGuestInvitedV1,
  calendarEventRemovedV1,
  calendarReminderDueV1,
  calendarMealPlanReminderDueV1,
  calendarEventUpdatedV1,
  familyCreatedV1,
  familyMemberAddedV1,
  familyMemberUpdatedV1,
  familyMemberRemovedV1,
  userCreatedV1,
  userProfileUpdatedV1,
  userTimeZoneUpdatedV1,
  passwordChangedV1,
  recoveryCodeRegeneratedV1,
  userNotifiedV1,
  ingredientCreatedV1,
  ingredientUpdatedV1,
  ingredientArchivedV1,
  mealCreatedV1,
  mealVersionPublishedV1,
  mealArchivedV1,
  mealPlanItemCreatedV1,
  mealPlanItemUpdatedV1,
  mealPlanItemRemovedV1,
  mealPlanItemCreatedV2,
  mealPlanItemUpdatedV2,
  mealPlanItemCreatedV3,
  mealPlanItemUpdatedV3,
  mealPlanItemRemovedV2,
  mealTypesChangedV1,
];
