// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useCalendars } from "../../calendars/use-calendars.js";
import { NotificationsInboxProvider } from "../../notifications/index.js";
import { useSession } from "../../session/use-session.js";
import { UploadQueueProvider } from "../../uploads/index.js";
import { ToastProvider } from "../../toasts/index.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { UploadQueuePanel } from "./components/upload-queue-panel/upload-queue-panel.js";
import { RouteChunkBoundary } from "../../route-loading/route-chunk-boundary/route-chunk-boundary.js";
import type { CurrentUser, FamiliesContext, ShellContext } from "../../types.js";
import { AppHeader } from "./components/app-header/app-header.js";
import { AppSidebar } from "./components/app-sidebar/app-sidebar.js";
import { UploadToastBridge } from "./components/upload-toast-bridge/upload-toast-bridge.js";
import { MobileTabBar } from "./components/mobile-tab-bar/mobile-tab-bar.js";
import { appShellCss, appShellStyle } from "./styles.js";

export const AppShell = () => {
  const session = useSession();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const familiesState = useOutletContext<FamiliesContext>();
  const calendarsState = useCalendars(session.status === "signedIn");
  const { pathname } = useLocation();
  const shellContext: ShellContext = { ...familiesState, calendars: calendarsState };
  if (session.status !== "signedIn") {
    return null;
  }
  const user: CurrentUser = {
    name: session.user.displayName,
    email: session.user.email,
    role: session.user.instanceRole === "admin" ? "admin" : "member",
  };

  return (
    <NotificationsInboxProvider>
      <ToastProvider placement={phone ? "top" : "bottom-start"}>
        <UploadQueueProvider>
          <UploadToastBridge />
          <div style={appShellStyle}>
            <style>{appShellCss}</style>
            <AppSidebar user={user} families={familiesState.families} />
            <AppHeader />
            <main className="og-shell-main" tabIndex={-1}>
              <RouteChunkBoundary key={pathname} variant="page">
                <Outlet context={shellContext} />
              </RouteChunkBoundary>
            </main>
            <MobileTabBar />
            <UploadQueuePanel />
          </div>
        </UploadQueueProvider>
      </ToastProvider>
    </NotificationsInboxProvider>
  );
};
