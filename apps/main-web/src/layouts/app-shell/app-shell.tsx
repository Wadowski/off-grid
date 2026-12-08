// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useCalendars } from "../../calendars/use-calendars.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { RouteChunkBoundary } from "../../route-loading/route-chunk-boundary/route-chunk-boundary.js";
import { ToastProvider } from "../../toasts/index.js";
import { useSession } from "../../session/use-session.js";
import type { CurrentUser, FamiliesContext, ShellContext } from "../../types.js";
import { AppShellFrame } from "./components/app-shell-frame/app-shell-frame.js";
import { ShellContentSkeleton } from "./components/shell-content-skeleton/shell-content-skeleton.js";
import { UploadToastBridge } from "./components/upload-toast-bridge/upload-toast-bridge.js";

export const AppShell = () => {
  const session = useSession();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const familiesState = useOutletContext<FamiliesContext>();
  const calendarsState = useCalendars(session.status === "signedIn");
  const { pathname } = useLocation();
  // Notes views share one layout, so moving between them keeps the collections rail mounted.
  const boundaryKey = pathname.startsWith("/notes") ? "/notes" : pathname;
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
    <ToastProvider placement={phone ? "top" : "bottom-start"}>
      <AppShellFrame user={user} families={familiesState.families}>
        <UploadToastBridge />
        {familiesState.listStatus === "loading" ? (
          <ShellContentSkeleton />
        ) : (
          <RouteChunkBoundary key={boundaryKey} variant="page">
            <Outlet context={shellContext} />
          </RouteChunkBoundary>
        )}
      </AppShellFrame>
    </ToastProvider>
  );
};
