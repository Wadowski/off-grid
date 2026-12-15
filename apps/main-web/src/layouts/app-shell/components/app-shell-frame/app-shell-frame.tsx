// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { NotificationsInboxProvider } from "../../../../notifications/index.js";
import { UploadQueueProvider } from "../../../../uploads/index.js";
import { appShellCss, appShellStyle } from "../../styles.js";
import { PhoneChromeContext } from "../../phone-chrome/phone-chrome-context.js";
import { AppHeader } from "../app-header/app-header.js";
import { AppSidebar } from "../app-sidebar/app-sidebar.js";
import { MobileTabBar } from "../mobile-tab-bar/mobile-tab-bar.js";
import { UploadQueuePanel } from "../upload-queue-panel/upload-queue-panel.js";
import type { AppShellFrameProps } from "./types.js";

export const AppShellFrame = ({ user, families, children }: AppShellFrameProps) => {
  const [tabBarHidden, setTabBarHidden] = useState(false);
  return (
    <NotificationsInboxProvider idle={user === undefined}>
      <UploadQueueProvider>
        <PhoneChromeContext.Provider value={{ tabBarHidden, setTabBarHidden }}>
          <div style={appShellStyle} data-tab-bar={tabBarHidden ? "hidden" : undefined}>
            <style>{appShellCss}</style>
            <AppSidebar user={user} families={families} />
            <AppHeader />
            <main className="og-shell-main" tabIndex={-1}>
              {children}
            </main>
            <MobileTabBar />
            <UploadQueuePanel />
          </div>
        </PhoneChromeContext.Provider>
      </UploadQueueProvider>
    </NotificationsInboxProvider>
  );
};
