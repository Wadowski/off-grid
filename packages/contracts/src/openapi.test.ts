// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildOpenApiDocument } from "./build-open-api-document.js";
import { filesErrorCodeSchema } from "./files-error-code-schema.js";
import { renderOpenApi } from "./render-open-api.js";

describe("buildOpenApiDocument", () => {
  it("publishes the shared HTTP schemas as components", () => {
    const document = buildOpenApiDocument();

    expect(document.openapi).toBe("3.1.0");
    expect(Object.keys(document.components.schemas).sort()).toEqual([
      "AccessGroupId",
      "AccountCreated",
      "AccountProfile",
      "ActiveFamily",
      "AddFoodMealPlanItemRequest",
      "AdminUser",
      "AdminUserList",
      "Breadcrumb",
      "Calendar",
      "CalendarEventSearchResult",
      "CalendarList",
      "ChangePasswordRequest",
      "ContentTicket",
      "ContentTicketRequest",
      "CreateAccountRequest",
      "CreateCalendarEventRequest",
      "CreateCalendarRequest",
      "CreateCrossEntityLinkRequest",
      "CreateFamilyRequest",
      "CreateFolderRequest",
      "CreateFoodIngredientCategoryRequest",
      "CreateFoodIngredientRequest",
      "CreateFoodMealRequest",
      "CreateFoodMealTypeRequest",
      "CreateListCalendarEventRequest",
      "CreateListItemRequest",
      "CreateListShareRequest",
      "CreateNoteFolderRequest",
      "CreateNoteRequest",
      "CreateNoteShareRequest",
      "CreateUploadRequest",
      "CrossEntityLink",
      "CrossEntityLinkEnd",
      "CrossEntityLinkList",
      "Drive",
      "DriveList",
      "EmailCodeRequest",
      "ErrorResponse",
      "EventGuestList",
      "Family",
      "FamilyId",
      "FamilyList",
      "File",
      "FileDetails",
      "FileList",
      "FileListItem",
      "FileSearchResult",
      "FileVersion",
      "FileVersionList",
      "FilesErrorCode",
      "FoodAllergenList",
      "FoodDietTypeList",
      "FoodIngredient",
      "FoodIngredientCategory",
      "FoodIngredientCategoryList",
      "FoodIngredientList",
      "FoodMeal",
      "FoodMealList",
      "FoodMealPlan",
      "FoodMealPlanAccessList",
      "FoodMealPlanItem",
      "FoodMealPlanList",
      "FoodMealPlanMemberAccess",
      "FoodMealType",
      "FoodMealTypeList",
      "FoodMealVersion",
      "FoodMemberNutrition",
      "FoodNutrientList",
      "FoodUnitList",
      "InstanceSettings",
      "InstanceSettingsUpdate",
      "InviteEventGuestRequest",
      "List",
      "ListCalendarEvent",
      "ListCounts",
      "ListItem",
      "ListItemPage",
      "ListItemSuggestionPage",
      "ListMentionableList",
      "ListPage",
      "ListSearchPage",
      "ListShare",
      "ListShareList",
      "ListShareTargetList",
      "MailSettings",
      "MailSettingsRequest",
      "MoveFileRequest",
      "MoveFileResult",
      "MoveFoodMealPlanItemRequest",
      "MoveNoteFolderRequest",
      "MoveNoteFolderResult",
      "MoveNoteRequest",
      "MoveNoteResult",
      "Note",
      "NoteFolder",
      "NoteFolderList",
      "NoteList",
      "NoteMentionableList",
      "NoteShare",
      "NoteShareList",
      "NoteShareTargetList",
      "NoteTagCountList",
      "NoteVersionConflict",
      "NotesErrorCode",
      "NotificationList",
      "NotificationsMarkAllRead",
      "PasswordConfirmationRequest",
      "PasswordRecoveryOptions",
      "PasswordRecoveryRequest",
      "PasswordResetIssued",
      "PasswordResetRequest",
      "PublishFoodMealVersionRequest",
      "RecoveryCodeIssued",
      "RegistrationStatus",
      "RenameFileRequest",
      "RenameNoteFolderRequest",
      "SelectActiveFamilyRequest",
      "SessionAccess",
      "SessionList",
      "SetFoodMealPlanAccessRequest",
      "SetFoodMealPlanItemAssigneesRequest",
      "SetFoodMealPlanNotesRequest",
      "SetFoodMealTypesRequest",
      "SetListItemCheckedRequest",
      "SetNoteTodoRequest",
      "SharedListsGroupList",
      "SharedNotesGroupList",
      "SignInRequest",
      "SignedIn",
      "SystemUpdate",
      "SystemUpdateApplyResult",
      "SystemUpdateCheck",
      "SystemUpdateNightly",
      "SystemVersion",
      "Timestamp",
      "ToggleNoteTodoRequest",
      "UpdateCalendarRequest",
      "UpdateFoodIngredientRequest",
      "UpdateFoodMealPlanItemRequest",
      "UpdateListItemRequest",
      "UpdateListShareRequest",
      "UpdateNoteRequest",
      "UpdateNoteShareRequest",
      "UpdateProfileRequest",
      "Upload",
      "UploadLimit",
      "UserId",
    ]);
  });
});

describe("buildOpenApiDocument calendar paths", () => {
  it("publishes the calendar routes with their operation ids", () => {
    const { paths } = buildOpenApiDocument();

    expect(Object.keys(paths).sort()).toEqual([
      "/calendar/events",
      "/calendars",
      "/calendars/{id}",
      "/calendars/{id}/events",
      "/drives",
      "/drives/{id}/children",
      "/drives/{id}/files",
      "/drives/{id}/folders",
      "/drives/{id}/trash",
      "/events/{id}/guests",
      "/events/{id}/guests/{guestUserId}",
      "/file-content/{ticket}",
      "/files/search",
      "/files/upload-limit",
      "/files/{id}",
      "/files/{id}/children",
      "/files/{id}/content",
      "/files/{id}/content-tickets",
      "/files/{id}/move",
      "/files/{id}/restore",
      "/files/{id}/trash",
      "/files/{id}/versions",
      "/files/{id}/versions/{versionId}",
      "/files/{id}/versions/{versionId}/content",
      "/files/{id}/versions/{versionId}/restore",
      "/food/allergens",
      "/food/diet-types",
      "/food/ingredient-categories",
      "/food/ingredients",
      "/food/ingredients/{id}",
      "/food/ingredients/{id}/archive",
      "/food/meal-plan-access",
      "/food/meal-plan-access/{userId}",
      "/food/meal-plans",
      "/food/meal-plans/{date}",
      "/food/meal-plans/{date}/items",
      "/food/meal-plans/{date}/items/{itemId}",
      "/food/meal-plans/{date}/items/{itemId}/assignees",
      "/food/meal-plans/{date}/items/{itemId}/move",
      "/food/meal-types",
      "/food/meals",
      "/food/meals/{id}",
      "/food/meals/{id}/archive",
      "/food/meals/{id}/types",
      "/food/meals/{id}/versions",
      "/food/meals/{id}/versions/{v}",
      "/food/meals/{id}/versions/{v}/fork",
      "/food/nutrients",
      "/food/nutrition",
      "/food/units",
      "/links",
      "/links/{id}",
      "/lists",
      "/lists/counts",
      "/lists/items/{itemId}",
      "/lists/items/{itemId}/check",
      "/lists/items/{itemId}/restore",
      "/lists/search",
      "/lists/share-targets",
      "/lists/shared-with-me",
      "/lists/{id}",
      "/lists/{id}/calendar-event",
      "/lists/{id}/item-suggestions",
      "/lists/{id}/items",
      "/lists/{id}/mentionables",
      "/lists/{id}/restore",
      "/lists/{id}/shares",
      "/lists/{id}/shares/{sharedWithUserId}",
      "/me/notifications",
      "/me/notifications/read-all",
      "/me/notifications/stream",
      "/me/notifications/{notificationId}/read",
      "/note-folders",
      "/note-folders/{id}",
      "/note-folders/{id}/move",
      "/note-folders/{id}/restore",
      "/notes",
      "/notes/share-targets",
      "/notes/shared-with-me",
      "/notes/tags",
      "/notes/trash",
      "/notes/{id}",
      "/notes/{id}/archive",
      "/notes/{id}/mentionables",
      "/notes/{id}/move",
      "/notes/{id}/pin",
      "/notes/{id}/restore",
      "/notes/{id}/shares",
      "/notes/{id}/shares/{sharedWithUserId}",
      "/notes/{id}/todo",
      "/notes/{id}/todos/{index}",
      "/notes/{id}/trash",
      "/shared-covers/{id}/content-tickets",
      "/system/update",
      "/system/update/apply",
      "/system/update/check",
      "/system/update/nightly",
      "/system/updater/nightly",
      "/system/version",
      "/uploads",
      "/uploads/{id}",
    ]);
    expect(paths["/events/{id}/guests"].post.operationId).toBe("inviteEventGuest");
    expect(paths["/events/{id}/guests"].get.operationId).toBe("listEventGuests");
    expect(paths["/events/{id}/guests/{guestUserId}"].delete.operationId).toBe("removeEventGuest");
    expect(paths["/calendars/{id}/events"].post.operationId).toBe("createCalendarEvent");
    expect(paths["/calendar/events"].get.operationId).toBe("searchCalendarEvents");
    expect(paths["/calendars"].get.operationId).toBe("listCalendars");
    expect(paths["/calendars"].post.operationId).toBe("createCalendar");
    expect(paths["/calendars/{id}"].patch.operationId).toBe("updateCalendar");
    expect(paths["/calendars/{id}"].delete.operationId).toBe("removeCalendar");
    expect(paths["/me/notifications"].get.operationId).toBe("listNotifications");
    expect(
      paths["/me/notifications"].get.parameters.map(
        (parameter: { name: string }) => parameter.name,
      ),
    ).toEqual(["cursor", "limit", "category", "unread"]);
    expect(paths["/me/notifications/{notificationId}/read"].post.operationId).toBe(
      "markNotificationRead",
    );
    expect(paths["/me/notifications/read-all"].post.operationId).toBe("markAllNotificationsRead");
    expect(paths["/system/updater/nightly"].get.operationId).toBe("getSystemUpdaterNightly");
    expect(paths["/me/notifications/stream"].get.operationId).toBe("streamNotifications");
    expect(Object.keys(paths["/me/notifications/stream"].get.responses["200"].content)).toEqual([
      "text/event-stream",
    ]);
    expect(paths["/me/notifications/stream"].get.responses["401"]).toBeDefined();
  });
});

describe("renderOpenApi", () => {
  it("is deterministic", () => {
    expect(renderOpenApi()).toBe(renderOpenApi());
  });

  it("matches the committed openapi.json", () => {
    const committed = readFileSync(new URL("../openapi.json", import.meta.url), "utf8");

    expect(committed).toBe(renderOpenApi());
  });
});

describe("buildOpenApiDocument files error codes", () => {
  it("names only codes that filesErrorCodeSchema defines", () => {
    const { paths } = buildOpenApiDocument();
    const filesPaths = Object.fromEntries(
      Object.entries(paths).filter(([path]) => /^\/(drives|files|uploads)(\/|$)/.test(path)),
    );
    const codes = new Set(
      [...JSON.stringify(filesPaths).matchAll(/\b([A-Z][A-Z0-9_]+): /g)].map((match) => match[1]),
    );

    expect(codes.size).toBeGreaterThan(0);
    for (const code of codes) {
      expect(filesErrorCodeSchema.options).toContain(code);
    }
  });
});

describe("buildOpenApiDocument file search path", () => {
  it("publishes the search as a GET with a repeatable drive filter, an opt-in folder flag and a paged result", () => {
    const { paths } = buildOpenApiDocument();
    const search = paths["/files/search"].get;

    expect(search.operationId).toBe("searchFiles");
    expect(search.parameters.map((parameter) => parameter.name)).toEqual([
      "q",
      "driveId",
      "limit",
      "cursor",
      "includeFolders",
    ]);
    expect(search.responses["200"].content["application/json"].schema.$ref).toBe(
      "#/components/schemas/FileSearchResult",
    );
  });
});
