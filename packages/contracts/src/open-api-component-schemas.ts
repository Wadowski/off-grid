// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { z } from "zod";
import { accountCreatedSchema } from "./account-created-schema.js";
import { adminUserListSchema } from "./admin-user-list-schema.js";
import { adminUserSchema } from "./admin-user-schema.js";
import { createAccountRequestSchema } from "./create-account-request-schema.js";
import { accessGroupIdSchema } from "./access-group-id-schema.js";
import { accountProfileSchema } from "./account-profile-schema.js";
import { fileSearchResultSchema } from "./file-search-result-schema.js";
import { calendarEventSearchResultSchema } from "./calendar-event-search-result-schema.js";
import { calendarListSchema } from "./calendar-list-schema.js";
import { calendarSchema } from "./calendar-schema.js";
import { createCrossEntityLinkRequestSchema } from "./create-cross-entity-link-request-schema.js";
import { crossEntityLinkEndSchema } from "./cross-entity-link-end-schema.js";
import { crossEntityLinkListSchema } from "./cross-entity-link-list-schema.js";
import { crossEntityLinkSchema } from "./cross-entity-link-schema.js";
import { createCalendarEventRequestSchema } from "./create-calendar-event-request-schema.js";
import { createListCalendarEventRequestSchema } from "./create-list-calendar-event-request-schema.js";
import { listCalendarEventSchema } from "./list-calendar-event-schema.js";
import { createCalendarRequestSchema } from "./create-calendar-request-schema.js";
import { inviteEventGuestRequestSchema } from "./invite-event-guest-request-schema.js";
import { eventGuestListSchema } from "./event-guest-list-schema.js";
import { updateCalendarRequestSchema } from "./update-calendar-request-schema.js";
import { changePasswordRequestSchema } from "./change-password-request-schema.js";
import { passwordConfirmationRequestSchema } from "./password-confirmation-request-schema.js";
import { notificationListSchema } from "./notification-schema.js";
import { notificationMarkAllReadSchema } from "./notification-mark-all-read-schema.js";
import { recoveryCodeIssuedSchema } from "./recovery-code-issued-schema.js";
import { sessionListSchema } from "./session-list-schema.js";
import { updateProfileRequestSchema } from "./update-profile-request-schema.js";
import { createFamilyRequestSchema } from "./create-family-request-schema.js";
import { errorResponseSchema } from "./error-response-schema.js";
import { familyIdSchema } from "./family-id-schema.js";
import { familyListSchema } from "./family-list-schema.js";
import {
  createFoodIngredientRequestSchema,
  foodIngredientListSchema,
  foodIngredientSchema,
  updateFoodIngredientRequestSchema,
} from "./food-ingredient-schemas.js";
import {
  createFoodMealTypeRequestSchema,
  foodMealTypeListSchema,
  foodMealTypeSchema,
  setFoodMealTypesRequestSchema,
} from "./food-meal-type-schemas.js";
import {
  createFoodMealRequestSchema,
  foodMealListSchema,
  foodMealSchema,
  foodMealVersionSchema,
  publishFoodMealVersionRequestSchema,
} from "./food-meal-schemas.js";
import {
  addFoodMealPlanItemRequestSchema,
  foodMealPlanItemSchema,
  foodMealPlanListSchema,
  foodMealPlanSchema,
  moveFoodMealPlanItemRequestSchema,
  setFoodMealPlanNotesRequestSchema,
  updateFoodMealPlanItemRequestSchema,
} from "./food-meal-plan-schemas.js";
import { setFoodMealPlanItemAssigneesRequestSchema } from "./food-meal-plan-assignee-schemas.js";
import {
  foodMealPlanAccessListSchema,
  foodMealPlanMemberAccessSchema,
  setFoodMealPlanAccessRequestSchema,
} from "./food-meal-plan-access-schemas.js";
import { foodUnitListSchema } from "./food-unit-list-schema.js";
import { foodMemberNutritionSchema } from "./food-nutrition-schemas.js";
import {
  createFoodIngredientCategoryRequestSchema,
  foodAllergenListSchema,
  foodDietTypeListSchema,
  foodIngredientCategoryListSchema,
  foodIngredientCategorySchema,
  foodNutrientListSchema,
} from "./food-reference-schemas.js";
import { instanceSettingsSchema } from "./instance-settings-schema.js";
import { instanceSettingsUpdateSchema } from "./instance-settings-update-schema.js";
import { mailSettingsRequestSchema } from "./mail-settings-request-schema.js";
import { mailSettingsSchema } from "./mail-settings-schema.js";
import { familySchema } from "./family-schema.js";
import { activeFamilySchema } from "./active-family-schema.js";
import { selectActiveFamilyRequestSchema } from "./select-active-family-request-schema.js";
import { passwordResetIssuedSchema } from "./password-reset-issued-schema.js";
import { passwordResetRequestSchema } from "./password-reset-request-schema.js";
import { passwordRecoveryOptionsSchema } from "./password-recovery-options-schema.js";
import { passwordRecoveryRequestSchema } from "./password-recovery-request-schema.js";
import { emailCodeRequestSchema } from "./email-code-request-schema.js";
import { registrationStatusSchema } from "./registration-status-schema.js";
import { sessionAccessSchema } from "./session-access-schema.js";
import { signInRequestSchema } from "./sign-in-request-schema.js";
import { signedInSchema } from "./signed-in-schema.js";
import { timestampSchema } from "./timestamp-schema.js";
import { userIdSchema } from "./user-id-schema.js";
import { driveSchema } from "./drive-schema.js";
import { driveListSchema } from "./drive-list-schema.js";
import { uploadLimitSchema } from "./upload-limit-schema.js";
import { fileSchema } from "./file-schema.js";
import { fileListSchema } from "./file-list-schema.js";
import { fileListItemSchema } from "./file-list-item-schema.js";
import { fileDetailsSchema } from "./file-details-schema.js";
import { breadcrumbSchema } from "./breadcrumb-schema.js";
import { fileVersionSchema } from "./file-version-schema.js";
import { fileVersionListSchema } from "./file-version-list-schema.js";
import { contentTicketSchema } from "./content-ticket-schema.js";
import { contentTicketRequestSchema } from "./content-ticket-request-schema.js";
import { createFolderRequestSchema } from "./create-folder-request-schema.js";
import { renameFileRequestSchema } from "./rename-file-request-schema.js";
import { moveFileRequestSchema } from "./move-file-request-schema.js";
import { moveFileResultSchema } from "./move-file-result-schema.js";
import { createUploadRequestSchema } from "./create-upload-request-schema.js";
import { uploadSchema } from "./upload-schema.js";
import { filesErrorCodeSchema } from "./files-error-code-schema.js";
import { systemVersionSchema } from "./system-version-schema.js";
import { systemUpdateSchema } from "./system-update-schema.js";
import { systemUpdateCheckSchema } from "./system-update-check-schema.js";
import { systemUpdateApplyResultSchema } from "./system-update-apply-result-schema.js";
import { systemUpdateNightlySchema } from "./system-update-nightly-schema.js";
import { noteSchema } from "./note-schema.js";
import { noteListSchema } from "./note-list-schema.js";
import { noteTagCountListSchema } from "./note-tag-count-list-schema.js";
import { sharedNotesGroupListSchema } from "./shared-notes-group-list-schema.js";
import { noteShareTargetListSchema } from "./note-share-target-list-schema.js";
import { noteMentionableListSchema } from "./note-mentionable-list-schema.js";
import { listMentionableListSchema } from "./list-mentionable-list-schema.js";
import { createNoteRequestSchema } from "./create-note-request-schema.js";
import { updateNoteRequestSchema } from "./update-note-request-schema.js";
import { moveNoteRequestSchema } from "./move-note-request-schema.js";
import { moveNoteResultSchema } from "./move-note-result-schema.js";
import { toggleNoteTodoRequestSchema } from "./toggle-note-todo-request-schema.js";
import { setNoteTodoRequestSchema } from "./set-note-todo-request-schema.js";
import { noteVersionConflictSchema } from "./note-version-conflict-schema.js";
import { notesErrorCodeSchema } from "./notes-error-code-schema.js";
import { noteFolderSchema } from "./note-folder-schema.js";
import { noteFolderListSchema } from "./note-folder-list-schema.js";
import { createNoteFolderRequestSchema } from "./create-note-folder-request-schema.js";
import { renameNoteFolderRequestSchema } from "./rename-note-folder-request-schema.js";
import { moveNoteFolderRequestSchema } from "./move-note-folder-request-schema.js";
import { moveNoteFolderResultSchema } from "./move-note-folder-result-schema.js";
import { noteShareSchema } from "./note-share-schema.js";
import { noteShareListSchema } from "./note-share-list-schema.js";
import { createNoteShareRequestSchema } from "./create-note-share-request-schema.js";
import { updateNoteShareRequestSchema } from "./update-note-share-request-schema.js";
import { listShareSchema } from "./list-share-schema.js";
import { listShareListSchema } from "./list-share-list-schema.js";
import { listShareTargetListSchema } from "./list-share-target-list-schema.js";
import { listItemSuggestionPageSchema } from "./list-item-suggestion-page-schema.js";
import { listItemPageSchema } from "./list-item-page-schema.js";
import { listItemSchema } from "./list-item-schema.js";
import { createListItemRequestSchema } from "./create-list-item-request-schema.js";
import { updateListItemRequestSchema } from "./update-list-item-request-schema.js";
import { setListItemCheckedRequestSchema } from "./set-list-item-checked-request-schema.js";
import { createListShareRequestSchema } from "./create-list-share-request-schema.js";
import { updateListShareRequestSchema } from "./update-list-share-request-schema.js";
import { sharedListsGroupListSchema } from "./shared-lists-group-list-schema.js";
import { listPageSchema } from "./list-page-schema.js";
import { listSchema } from "./list-schema.js";
import { listCountsSchema } from "./list-counts-schema.js";
import { listSearchPageSchema } from "./list-search-result-schema.js";

export const openApiComponentSchemas = {
  FamilyId: familyIdSchema,
  UserId: userIdSchema,
  AccessGroupId: accessGroupIdSchema,
  Timestamp: timestampSchema,
  ErrorResponse: errorResponseSchema,
  CreateFamilyRequest: createFamilyRequestSchema,
  InviteEventGuestRequest: inviteEventGuestRequestSchema,
  EventGuestList: eventGuestListSchema,
  Family: familySchema,
  ActiveFamily: activeFamilySchema,
  SelectActiveFamilyRequest: selectActiveFamilyRequestSchema,
  FamilyList: familyListSchema,
  FoodUnitList: foodUnitListSchema,
  FoodMemberNutrition: foodMemberNutritionSchema,
  FoodNutrientList: foodNutrientListSchema,
  FoodAllergenList: foodAllergenListSchema,
  FoodDietTypeList: foodDietTypeListSchema,
  FoodIngredientCategory: foodIngredientCategorySchema,
  FoodIngredientCategoryList: foodIngredientCategoryListSchema,
  CreateFoodIngredientCategoryRequest: createFoodIngredientCategoryRequestSchema,
  FoodIngredient: foodIngredientSchema,
  FoodIngredientList: foodIngredientListSchema,
  CreateFoodIngredientRequest: createFoodIngredientRequestSchema,
  UpdateFoodIngredientRequest: updateFoodIngredientRequestSchema,
  FoodMeal: foodMealSchema,
  FoodMealList: foodMealListSchema,
  FoodMealVersion: foodMealVersionSchema,
  CreateFoodMealRequest: createFoodMealRequestSchema,
  PublishFoodMealVersionRequest: publishFoodMealVersionRequestSchema,
  FoodMealPlan: foodMealPlanSchema,
  FoodMealPlanList: foodMealPlanListSchema,
  FoodMealPlanItem: foodMealPlanItemSchema,
  AddFoodMealPlanItemRequest: addFoodMealPlanItemRequestSchema,
  UpdateFoodMealPlanItemRequest: updateFoodMealPlanItemRequestSchema,
  MoveFoodMealPlanItemRequest: moveFoodMealPlanItemRequestSchema,
  SetFoodMealPlanNotesRequest: setFoodMealPlanNotesRequestSchema,
  SetFoodMealPlanItemAssigneesRequest: setFoodMealPlanItemAssigneesRequestSchema,
  FoodMealPlanAccessList: foodMealPlanAccessListSchema,
  FoodMealPlanMemberAccess: foodMealPlanMemberAccessSchema,
  SetFoodMealPlanAccessRequest: setFoodMealPlanAccessRequestSchema,
  FoodMealType: foodMealTypeSchema,
  FoodMealTypeList: foodMealTypeListSchema,
  CreateFoodMealTypeRequest: createFoodMealTypeRequestSchema,
  SetFoodMealTypesRequest: setFoodMealTypesRequestSchema,
  CreateAccountRequest: createAccountRequestSchema,
  AccountCreated: accountCreatedSchema,
  RegistrationStatus: registrationStatusSchema,
  SignInRequest: signInRequestSchema,
  SignedIn: signedInSchema,
  SessionAccess: sessionAccessSchema,
  AdminUser: adminUserSchema,
  AdminUserList: adminUserListSchema,
  Calendar: calendarSchema,
  CrossEntityLink: crossEntityLinkSchema,
  CrossEntityLinkEnd: crossEntityLinkEndSchema,
  CrossEntityLinkList: crossEntityLinkListSchema,
  CreateCrossEntityLinkRequest: createCrossEntityLinkRequestSchema,
  CalendarList: calendarListSchema,
  CalendarEventSearchResult: calendarEventSearchResultSchema,
  FileSearchResult: fileSearchResultSchema,
  CreateCalendarRequest: createCalendarRequestSchema,
  CreateCalendarEventRequest: createCalendarEventRequestSchema,
  UpdateCalendarRequest: updateCalendarRequestSchema,
  PasswordResetRequest: passwordResetRequestSchema,
  PasswordRecoveryRequest: passwordRecoveryRequestSchema,
  PasswordRecoveryOptions: passwordRecoveryOptionsSchema,
  EmailCodeRequest: emailCodeRequestSchema,
  PasswordResetIssued: passwordResetIssuedSchema,
  InstanceSettings: instanceSettingsSchema,
  InstanceSettingsUpdate: instanceSettingsUpdateSchema,
  MailSettings: mailSettingsSchema,
  MailSettingsRequest: mailSettingsRequestSchema,
  AccountProfile: accountProfileSchema,
  UpdateProfileRequest: updateProfileRequestSchema,
  ChangePasswordRequest: changePasswordRequestSchema,
  PasswordConfirmationRequest: passwordConfirmationRequestSchema,
  RecoveryCodeIssued: recoveryCodeIssuedSchema,
  SessionList: sessionListSchema,
  NotificationList: notificationListSchema,
  NotificationsMarkAllRead: notificationMarkAllReadSchema,
  Drive: driveSchema,
  DriveList: driveListSchema,
  UploadLimit: uploadLimitSchema,
  File: fileSchema,
  FileListItem: fileListItemSchema,
  FileList: fileListSchema,
  FileDetails: fileDetailsSchema,
  Breadcrumb: breadcrumbSchema,
  FileVersion: fileVersionSchema,
  FileVersionList: fileVersionListSchema,
  CreateFolderRequest: createFolderRequestSchema,
  ContentTicket: contentTicketSchema,
  ContentTicketRequest: contentTicketRequestSchema,
  RenameFileRequest: renameFileRequestSchema,
  MoveFileRequest: moveFileRequestSchema,
  MoveFileResult: moveFileResultSchema,
  CreateUploadRequest: createUploadRequestSchema,
  Upload: uploadSchema,
  FilesErrorCode: filesErrorCodeSchema,
  SystemVersion: systemVersionSchema,
  SystemUpdate: systemUpdateSchema,
  SystemUpdateCheck: systemUpdateCheckSchema,
  SystemUpdateApplyResult: systemUpdateApplyResultSchema,
  SystemUpdateNightly: systemUpdateNightlySchema,
  Note: noteSchema,
  NoteList: noteListSchema,
  NoteTagCountList: noteTagCountListSchema,
  SharedNotesGroupList: sharedNotesGroupListSchema,
  NoteShareTargetList: noteShareTargetListSchema,
  NoteMentionableList: noteMentionableListSchema,
  CreateNoteRequest: createNoteRequestSchema,
  UpdateNoteRequest: updateNoteRequestSchema,
  MoveNoteRequest: moveNoteRequestSchema,
  MoveNoteResult: moveNoteResultSchema,
  ToggleNoteTodoRequest: toggleNoteTodoRequestSchema,
  SetNoteTodoRequest: setNoteTodoRequestSchema,
  NoteVersionConflict: noteVersionConflictSchema,
  NotesErrorCode: notesErrorCodeSchema,
  NoteFolder: noteFolderSchema,
  NoteFolderList: noteFolderListSchema,
  CreateNoteFolderRequest: createNoteFolderRequestSchema,
  RenameNoteFolderRequest: renameNoteFolderRequestSchema,
  MoveNoteFolderRequest: moveNoteFolderRequestSchema,
  MoveNoteFolderResult: moveNoteFolderResultSchema,
  NoteShare: noteShareSchema,
  NoteShareList: noteShareListSchema,
  CreateNoteShareRequest: createNoteShareRequestSchema,
  UpdateNoteShareRequest: updateNoteShareRequestSchema,
  ListMentionableList: listMentionableListSchema,
  ListShare: listShareSchema,
  ListShareList: listShareListSchema,
  ListShareTargetList: listShareTargetListSchema,
  CreateListShareRequest: createListShareRequestSchema,
  UpdateListShareRequest: updateListShareRequestSchema,
  SharedListsGroupList: sharedListsGroupListSchema,
  ListSearchPage: listSearchPageSchema,
  ListPage: listPageSchema,
  List: listSchema,
  ListCounts: listCountsSchema,
  ListItemSuggestionPage: listItemSuggestionPageSchema,
  ListItem: listItemSchema,
  ListItemPage: listItemPageSchema,
  CreateListItemRequest: createListItemRequestSchema,
  UpdateListItemRequest: updateListItemRequestSchema,
  SetListItemCheckedRequest: setListItemCheckedRequestSchema,
  CreateListCalendarEventRequest: createListCalendarEventRequestSchema,
  ListCalendarEvent: listCalendarEventSchema,
} satisfies Record<string, z.ZodType>;
