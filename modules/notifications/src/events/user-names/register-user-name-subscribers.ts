// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { moduleUserNameSubscriptionsOf } from "@offgrid/user-projection";
import { NOTIFICATIONS_MODULE_NAME } from "../../constants.js";
import { findUserNameSourceVersion } from "../../infrastructure/user-names/find-user-name-source-version.js";
import { writeUserName } from "../../infrastructure/user-names/write-user-name.js";
import type { NotificationsModuleContext } from "../../types.js";

export const registerUserNameSubscribers = (context: NotificationsModuleContext): void => {
  const { created, profileUpdated } = moduleUserNameSubscriptionsOf(
    "notifications-user-name",
    NOTIFICATIONS_MODULE_NAME,
    context.db,
    { findSourceVersion: findUserNameSourceVersion, write: writeUserName },
  );
  context.eventBus.subscribe(created);
  context.eventBus.subscribe(profileUpdated);
};
