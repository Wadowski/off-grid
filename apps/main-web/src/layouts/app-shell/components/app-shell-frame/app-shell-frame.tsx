// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import { NotificationsInboxProvider } from "../../../../notifications/index.js";
import { ToastProvider } from "../../../../toasts/index.js";
import { UploadQueueProvider } from "../../../../uploads/index.js";
import { appShellCss, appShellStyle } from "../../styles.js";
import { AppHeader } from "../app-header/app-header.js";
import { AppSidebar } from "../app-sidebar/app-sidebar.js";
import { MobileTabBar } from "../mobile-tab-bar/mobile-tab-bar.js";
import { UploadQueuePanel } from "../upload-queue-panel/upload-queue-panel.js";
import { UploadToastBridge } from "../upload-toast-bridge/upload-toast-bridge.js";
import type { AppShellFrameProps } from "./types.js";

export const AppShellFrame = ({ user, families, children }: AppShellFrameProps) => {
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);

  return (
    <NotificationsInboxProvider idle={user === undefined}>
      <ToastProvider placement={phone ? "top" : "bottom-start"}>
        <UploadQueueProvider>
          <UploadToastBridge />
          <div style={appShellStyle}>
            <style>{appShellCss}</style>
            <AppSidebar user={user} families={families} />
            <AppHeader />
            <main className="og-shell-main" tabIndex={-1}>
              {children}
            </main>
            <MobileTabBar />
            <UploadQueuePanel />
          </div>
        </UploadQueueProvider>
      </ToastProvider>
    </NotificationsInboxProvider>
  );
};
