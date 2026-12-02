// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { CreateAccountPage } from "./pages/create-account-page/create-account-page.js";
import { AppsPage } from "./pages/apps-page/apps-page.js";
import { CreateFamilySpacePage } from "./pages/create-family-space-page/create-family-space-page.js";
import { JoinFamilySpacePage } from "./pages/join-family-space-page/join-family-space-page.js";
import { FamiliesPage } from "./pages/families-page/families-page.js";
import { FirstFamilyPage } from "./pages/first-family-page/first-family-page.js";
import { ForgotPasswordPage } from "./pages/forgot-password-page/forgot-password-page.js";
import { ResetPasswordPage } from "./pages/reset-password-page/reset-password-page.js";
import { SignInPage } from "./pages/sign-in-page/sign-in-page.js";
import { SettingsFamiliesPage } from "./pages/settings-families-page/settings-families-page.js";
import { FamilyManagerPage } from "./pages/family-manager-page/family-manager-page.js";
import { SettingsPage } from "./pages/settings-page/settings-page.js";
import { SettingsProfilePage } from "./pages/settings-profile-page/settings-profile-page.js";
import { SettingsPasswordPage } from "./pages/settings-password-page/settings-password-page.js";
import { SettingsDevicesPage } from "./pages/settings-devices-page/settings-devices-page.js";
import { SettingsRecoveryCodePage } from "./pages/settings-recovery-code-page/settings-recovery-code-page.js";
import { AdminPage } from "./pages/admin-page/admin-page.js";
import { AdminEmailPage } from "./pages/admin-email-page/admin-email-page.js";
import { AppShell } from "./layouts/app-shell/app-shell.js";
import { CalendarsPage } from "./pages/calendars-page/calendars-page.js";
import { CalendarViewsPage } from "./pages/calendar-views-page/calendar-views-page.js";
import { CalendarLayout } from "./layouts/calendar-layout/calendar-layout.js";
import { FilesLayout } from "./layouts/files-layout/files-layout.js";
import { FilesPage } from "./pages/files-page/files-page.js";
import { FilesTrashPage } from "./pages/files-trash-page/files-trash-page.js";
import { FileDetailsPage } from "./pages/file-details-page/file-details-page.js";
import { FilesDrivesPage } from "./pages/files-drives-page/files-drives-page.js";
import { NotificationsPage } from "./pages/notifications-page/notifications-page.js";
import { DriveRootRedirect } from "./pages/files-page/components/drive-root-redirect/drive-root-redirect.js";
import { FilesIndexRedirect } from "./pages/files-page/components/files-index-redirect/files-index-redirect.js";
import { CreateCalendarPage } from "./pages/create-calendar-page/create-calendar-page.js";
import { EditCalendarPage } from "./pages/edit-calendar-page/edit-calendar-page.js";
import { NewCalendarEventPage } from "./pages/new-calendar-event-page/new-calendar-event-page.js";
import { EVENT_DETAILS_ROUTE } from "./calendar-events/constants.js";
import { CalendarEventDetailsPage } from "./pages/calendar-event-details-page/calendar-event-details-page.js";
import { AuthLayout } from "./layouts/auth-layout/auth-layout.js";
import { FamilyDataLayout } from "./families/family-data-layout/family-data-layout.js";
import { FamilyOnboardingGate } from "./families/family-onboarding-gate/family-onboarding-gate.js";
import { FIRST_FAMILY_PATH, JOIN_FAMILY_PATH } from "./constants.js";
import { RedirectIfSignedIn } from "./session/guards/redirect-if-signed-in/redirect-if-signed-in.js";
import { RequireAdmin } from "./session/guards/require-admin/require-admin.js";
import { RequireSignedIn } from "./session/guards/require-signed-in/require-signed-in.js";
import { startSession } from "./session/start-session.js";

export const App = () => {
  useEffect(() => {
    void startSession();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route element={<RedirectIfSignedIn />}>
            <Route path="/sign-in" element={<SignInPage />} />
            <Route path="/create-account" element={<CreateAccountPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>
        </Route>
        <Route element={<RequireSignedIn />}>
          <Route element={<FamilyDataLayout />}>
            <Route element={<FamilyOnboardingGate />}>
              <Route element={<AuthLayout />}>
                <Route path={FIRST_FAMILY_PATH} element={<FirstFamilyPage />} />
                <Route path={JOIN_FAMILY_PATH} element={<JoinFamilySpacePage />} />
              </Route>
              <Route element={<AppShell />}>
                <Route index element={<FamiliesPage />} />
                <Route path="apps" element={<AppsPage />} />
                <Route path="notifications" element={<NotificationsPage />} />
                <Route path="calendar" element={<CalendarLayout />}>
                  <Route index element={<CalendarViewsPage view="agenda" />} />
                  <Route path="agenda" element={<CalendarViewsPage view="agenda" />} />
                  <Route path="day" element={<CalendarViewsPage view="day" />} />
                  <Route path="week" element={<CalendarViewsPage view="week" />} />
                  <Route path="month" element={<CalendarViewsPage view="month" />} />
                  <Route path="event/new" element={<NewCalendarEventPage />} />
                  <Route path={EVENT_DETAILS_ROUTE} element={<CalendarEventDetailsPage />} />
                </Route>
                <Route path="files" element={<FilesLayout />}>
                  <Route index element={<FilesIndexRedirect />} />
                  <Route path="drives" element={<FilesDrivesPage />} />
                  <Route path=":driveId" element={<DriveRootRedirect />} />
                  <Route path=":driveId/trash" element={<FilesTrashPage />} />
                  <Route path=":driveId/folder/:folderId?" element={<FilesPage />} />
                  <Route path=":driveId/file/:fileId" element={<FileDetailsPage />} />
                </Route>
                <Route path="calendar/calendars" element={<CalendarsPage />} />
                <Route path="calendar/new" element={<CreateCalendarPage />} />
                <Route path="calendar/:calendarId" element={<EditCalendarPage />} />
                <Route path="families/new" element={<CreateFamilySpacePage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="settings/families" element={<SettingsFamiliesPage />}>
                  <Route path=":familyId" element={<FamilyManagerPage />} />
                </Route>
                <Route path="settings/profile" element={<SettingsProfilePage />} />
                <Route path="settings/password" element={<SettingsPasswordPage />} />
                <Route path="settings/devices" element={<SettingsDevicesPage />} />
                <Route path="settings/recovery-code" element={<SettingsRecoveryCodePage />} />
                <Route element={<RequireAdmin />}>
                  <Route path="admin" element={<AdminPage />} />
                  <Route path="admin/email" element={<AdminEmailPage />} />
                </Route>
              </Route>
            </Route>
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
