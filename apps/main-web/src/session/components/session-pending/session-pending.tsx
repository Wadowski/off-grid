// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AppShellFrame } from "../../../layouts/app-shell/components/app-shell-frame/app-shell-frame.js";
import { ShellContentSkeleton } from "../../../layouts/app-shell/components/shell-content-skeleton/shell-content-skeleton.js";
import { AuthLayout } from "../../../layouts/auth-layout/auth-layout.js";
import { wasSignedIn } from "../../signed-in-marker.js";

export const SessionPending = () =>
  wasSignedIn() ? (
    <div data-testid="session-pending">
      <AppShellFrame user={undefined} families={[]}>
        <ShellContentSkeleton />
      </AppShellFrame>
    </div>
  ) : (
    <div data-testid="session-pending">
      <AuthLayout pending />
    </div>
  );
