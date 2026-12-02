// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Outlet, useLocation, useOutletContext } from "react-router-dom";
import { useCalendars } from "../../calendars/use-calendars.js";
import { useSession } from "../../session/use-session.js";
import { RouteChunkBoundary } from "../../route-loading/route-chunk-boundary/route-chunk-boundary.js";
import type { CurrentUser, FamiliesContext, ShellContext } from "../../types.js";
import { AppShellFrame } from "./components/app-shell-frame/app-shell-frame.js";
import { ShellContentSkeleton } from "./components/shell-content-skeleton/shell-content-skeleton.js";

export const AppShell = () => {
  const session = useSession();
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
    <AppShellFrame user={user} families={familiesState.families}>
      {familiesState.listStatus === "loading" ? (
        <ShellContentSkeleton />
      ) : (
        <RouteChunkBoundary key={pathname} variant="page">
          <Outlet context={shellContext} />
        </RouteChunkBoundary>
      )}
    </AppShellFrame>
  );
};
