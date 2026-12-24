// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { describe, expect, it } from "vitest";
import { appsPageStyle } from "../../pages/apps-page/styles.js";
import { calendarsPageStyle } from "../../pages/calendars-page/components/calendars-panel/styles.js";
import { familiesPageStyle } from "../../pages/families-page/styles.js";
import { familyManagerPageStyle } from "../../pages/family-manager-page/styles.js";
import { notificationsPageStyle } from "../../pages/notifications-page/styles.js";
import { settingsPageStyle } from "../../pages/settings-page/styles.js";
import { settingsSubpageStyle } from "../settings-subpage/styles.js";
import { pageColumnStyle } from "./styles.js";

describe("page width ownership", () => {
  it("gives the page column the only width and centering", () => {
    expect(pageColumnStyle).toMatchObject({ maxWidth: expect.any(String), marginInline: "auto" });
  });

  it.each([
    ["settings subpage", settingsSubpageStyle],
    ["settings index", settingsPageStyle],
    ["families list", familiesPageStyle],
    ["apps", appsPageStyle],
    ["notifications", notificationsPageStyle],
    ["calendars list", calendarsPageStyle],
    ["family manager", familyManagerPageStyle],
  ])("leaves the %s width to PageColumn", (_name, style) => {
    expect(style).not.toHaveProperty("maxWidth");
    expect(style).not.toHaveProperty("width");
    expect(style).not.toHaveProperty("marginInline");
  });
});
