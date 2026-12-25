// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createRoutesFromElements, Route } from "react-router-dom";
import { RouteEffects } from "./route-effects/route-effects.js";
import { AppShell } from "./layouts/app-shell/app-shell.js";
import { AuthLayout } from "./layouts/auth-layout/auth-layout.js";
import { FamilyDataLayout } from "./families/family-data-layout/family-data-layout.js";
import { FamilyOnboardingGate } from "./families/family-onboarding-gate/family-onboarding-gate.js";
import { EVENT_DETAILS_ROUTE } from "./calendar-events/constants.js";
import { FIRST_FAMILY_PATH, JOIN_FAMILY_PATH } from "./constants.js";
import { RedirectIfSignedIn } from "./session/guards/redirect-if-signed-in/redirect-if-signed-in.js";
import { RequireAdmin } from "./session/guards/require-admin/require-admin.js";
import { RequireSignedIn } from "./session/guards/require-signed-in/require-signed-in.js";
import { lazyPage } from "./route-loading/lazy-page/lazy-page.js";
import { loadAdminPages } from "./route-loading/route-groups/load-admin-pages.js";
import { loadAuthPages } from "./route-loading/route-groups/load-auth-pages.js";
import { loadCalendarPages } from "./route-loading/route-groups/load-calendar-pages.js";
import { loadFamilyPages } from "./route-loading/route-groups/load-family-pages.js";
import { loadFilesPages } from "./route-loading/route-groups/load-files-pages.js";
import { loadFoodPages } from "./route-loading/route-groups/load-food-pages.js";
import { loadListsPages } from "./route-loading/route-groups/load-lists-pages.js";
import { loadNotesPages } from "./route-loading/route-groups/load-notes-pages.js";
import { loadSettingsPages } from "./route-loading/route-groups/load-settings-pages.js";

const SignInRoute = lazyPage(loadAuthPages, "SignInPage");
const CreateAccountRoute = lazyPage(loadAuthPages, "CreateAccountPage");
const ForgotPasswordRoute = lazyPage(loadAuthPages, "ForgotPasswordPage");
const ResetPasswordRoute = lazyPage(loadAuthPages, "ResetPasswordPage");
const FirstFamilyRoute = lazyPage(loadFamilyPages, "FirstFamilyPage");
const JoinFamilySpaceRoute = lazyPage(loadFamilyPages, "JoinFamilySpacePage");
const FamiliesRoute = lazyPage(loadFamilyPages, "FamiliesPage");
const AppsRoute = lazyPage(loadFamilyPages, "AppsPage");
const NotificationsRoute = lazyPage(loadFamilyPages, "NotificationsPage");
const CreateFamilySpaceRoute = lazyPage(loadFamilyPages, "CreateFamilySpacePage");
const CalendarLayoutRoute = lazyPage(loadCalendarPages, "CalendarLayout");
const CalendarViewsRoute = lazyPage(loadCalendarPages, "CalendarViewsPage");
const NewCalendarEventRoute = lazyPage(loadCalendarPages, "NewCalendarEventPage");
const CalendarEventDetailsRoute = lazyPage(loadCalendarPages, "CalendarEventDetailsPage");
const CalendarsRoute = lazyPage(loadCalendarPages, "CalendarsPage");
const CreateCalendarRoute = lazyPage(loadCalendarPages, "CreateCalendarPage");
const EditCalendarRoute = lazyPage(loadCalendarPages, "EditCalendarPage");
const CalendarManagementRoute = lazyPage(loadCalendarPages, "CalendarManagementLayout");
const FilesLayoutRoute = lazyPage(loadFilesPages, "FilesLayout");
const FilesIndexRedirectRoute = lazyPage(loadFilesPages, "FilesIndexRedirect");
const FilesDrivesRoute = lazyPage(loadFilesPages, "FilesDrivesPage");
const DriveRootRedirectRoute = lazyPage(loadFilesPages, "DriveRootRedirect");
const FilesTrashRoute = lazyPage(loadFilesPages, "FilesTrashPage");
const FilesRoute = lazyPage(loadFilesPages, "FilesPage");
const FileDetailsRoute = lazyPage(loadFilesPages, "FileDetailsPage");
const NotesLayoutRoute = lazyPage(loadNotesPages, "NotesLayout");
const NotesIndexRedirectRoute = lazyPage(loadNotesPages, "NotesIndexRedirect");
const NotesPageRoute = lazyPage(loadNotesPages, "NotesPage");
const ListsLayoutRoute = lazyPage(loadListsPages, "ListsLayout");
const ListsIndexRedirectRoute = lazyPage(loadListsPages, "ListsIndexRedirect");
const ListsPageRoute = lazyPage(loadListsPages, "ListsPage");
const IngredientsPageRoute = lazyPage(loadFoodPages, "IngredientsPage");
const MealDiscoveryPageRoute = lazyPage(loadFoodPages, "MealDiscoveryPage");
const MealPlannerPageRoute = lazyPage(loadFoodPages, "MealPlannerPage");
const NutritionPageRoute = lazyPage(loadFoodPages, "NutritionPage");
const NewIngredientPageRoute = lazyPage(loadFoodPages, "NewIngredientPage");
const EditIngredientPageRoute = lazyPage(loadFoodPages, "EditIngredientPage");
const MealDetailsPageRoute = lazyPage(loadFoodPages, "MealDetailsPage");
const MealEditorPageRoute = lazyPage(loadFoodPages, "MealEditorPage");
const SettingsRoute = lazyPage(loadSettingsPages, "SettingsPage");
const SettingsFamiliesRoute = lazyPage(loadSettingsPages, "SettingsFamiliesPage");
const FamilyManagerRoute = lazyPage(loadSettingsPages, "FamilyManagerPage");
const SettingsProfileRoute = lazyPage(loadSettingsPages, "SettingsProfilePage");
const SettingsPasswordRoute = lazyPage(loadSettingsPages, "SettingsPasswordPage");
const SettingsDevicesRoute = lazyPage(loadSettingsPages, "SettingsDevicesPage");
const SettingsRecoveryCodeRoute = lazyPage(loadSettingsPages, "SettingsRecoveryCodePage");
const AdminRoute = lazyPage(loadAdminPages, "AdminPage");
const AdminEmailRoute = lazyPage(loadAdminPages, "AdminEmailPage");

export const appRoutes = createRoutesFromElements(
  <Route element={<RouteEffects />}>
    <Route element={<AuthLayout />}>
      <Route element={<RedirectIfSignedIn />}>
        <Route path="/sign-in" element={<SignInRoute />} />
        <Route path="/create-account" element={<CreateAccountRoute />} />
        <Route path="/forgot-password" element={<ForgotPasswordRoute />} />
        <Route path="/reset-password" element={<ResetPasswordRoute />} />
      </Route>
    </Route>
    <Route element={<RequireSignedIn />}>
      <Route element={<FamilyDataLayout />}>
        <Route element={<FamilyOnboardingGate />}>
          <Route element={<AuthLayout />}>
            <Route path={FIRST_FAMILY_PATH} element={<FirstFamilyRoute />} />
            <Route path={JOIN_FAMILY_PATH} element={<JoinFamilySpaceRoute />} />
          </Route>
          <Route element={<AppShell />}>
            <Route index element={<FamiliesRoute />} />
            <Route path="apps" element={<AppsRoute />} />
            <Route path="notifications" element={<NotificationsRoute />} />
            <Route path="calendar" element={<CalendarLayoutRoute />}>
              <Route index element={<CalendarViewsRoute view="agenda" />} />
              <Route path="agenda" element={<CalendarViewsRoute view="agenda" />} />
              <Route path="day" element={<CalendarViewsRoute view="day" />} />
              <Route path="week" element={<CalendarViewsRoute view="week" />} />
              <Route path="month" element={<CalendarViewsRoute view="month" />} />
              <Route path="event/new" element={<NewCalendarEventRoute />} />
              <Route path={EVENT_DETAILS_ROUTE} element={<CalendarEventDetailsRoute />} />
            </Route>
            <Route path="files" element={<FilesLayoutRoute />}>
              <Route index element={<FilesIndexRedirectRoute />} />
              <Route path="drives" element={<FilesDrivesRoute />} />
              <Route path=":driveId" element={<DriveRootRedirectRoute />} />
              <Route path=":driveId/trash" element={<FilesTrashRoute />} />
              <Route path=":driveId/folder/:folderId?" element={<FilesRoute />} />
              <Route path=":driveId/file/:fileId" element={<FileDetailsRoute />} />
            </Route>
            <Route path="notes" element={<NotesLayoutRoute />}>
              <Route index element={<NotesIndexRedirectRoute />} />
              <Route path=":owner" element={<NotesIndexRedirectRoute />} />
              <Route path=":owner/:folder/:noteId?" element={<NotesPageRoute />} />
            </Route>
            <Route path="lists" element={<ListsLayoutRoute />}>
              <Route index element={<ListsIndexRedirectRoute />} />
              <Route path=":view/:listId?" element={<ListsPageRoute />} />
            </Route>
            <Route path="meals" element={<MealDiscoveryPageRoute />} />
            <Route path="meals/planner" element={<MealPlannerPageRoute />} />
            <Route path="meals/planner/nutrition" element={<NutritionPageRoute />} />
            <Route path="meals/ingredients" element={<IngredientsPageRoute />} />
            <Route path="meals/ingredients/new" element={<NewIngredientPageRoute />} />
            <Route path="meals/ingredients/:ingredientId" element={<EditIngredientPageRoute />} />
            <Route path="meals/new" element={<MealEditorPageRoute />} />
            <Route path="meals/:mealId/edit" element={<MealEditorPageRoute />} />
            <Route path="meals/:mealId" element={<MealDetailsPageRoute />} />
            <Route element={<CalendarManagementRoute />}>
              <Route path="calendar/calendars" element={<CalendarsRoute />} />
              <Route path="calendar/new" element={<CreateCalendarRoute />} />
              <Route path="calendar/:calendarId" element={<EditCalendarRoute />} />
            </Route>
            <Route path="families/new" element={<CreateFamilySpaceRoute />} />
            <Route path="settings" element={<SettingsRoute />} />
            <Route path="settings/families" element={<SettingsFamiliesRoute />}>
              <Route path=":familyId" element={<FamilyManagerRoute />} />
            </Route>
            <Route path="settings/profile" element={<SettingsProfileRoute />} />
            <Route path="settings/password" element={<SettingsPasswordRoute />} />
            <Route path="settings/devices" element={<SettingsDevicesRoute />} />
            <Route path="settings/recovery-code" element={<SettingsRecoveryCodeRoute />} />
            <Route element={<RequireAdmin />}>
              <Route path="admin" element={<AdminRoute />} />
              <Route path="admin/email" element={<AdminEmailRoute />} />
            </Route>
          </Route>
        </Route>
      </Route>
    </Route>
  </Route>,
);
