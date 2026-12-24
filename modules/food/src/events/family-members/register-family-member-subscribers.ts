// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { userTimeZoneUpdatedV1 } from "@offgrid/contracts";
import {
  familyMemberRoleSubscriptionOf,
  familyMembershipSubscriptionOf,
} from "@offgrid/family-projection";
import { moduleUserNameSubscriptionsOf } from "@offgrid/user-projection";
import type { FoodSubscriberContext } from "../../types.js";
import { familyMemberRoleHandler } from "./family-member-role-handler.js";
import { familyMembershipHandler } from "./family-membership-handler.js";
import { findUserDirectorySourceVersion } from "./find-user-directory-source-version.js";
import { userTimeZoneHandler } from "./user-time-zone-handler.js";
import { writeUserDirectoryEntry } from "./write-user-directory-entry.js";

export const registerFamilyMemberSubscribers = (context: FoodSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    ...familyMembershipSubscriptionOf("food"),
    handler: (event) => familyMembershipHandler(context.db, event),
  });
  context.eventBus.subscribeToEvents({
    ...familyMemberRoleSubscriptionOf("food"),
    handler: (event) => familyMemberRoleHandler(context.db, event),
  });
  const { created, profileUpdated } = moduleUserNameSubscriptionsOf(
    "food-user-directory",
    "food",
    context.db,
    { findSourceVersion: findUserDirectorySourceVersion, write: writeUserDirectoryEntry },
  );
  context.eventBus.subscribe(created);
  context.eventBus.subscribe(profileUpdated);
  context.eventBus.subscribe({
    name: "food-user-time-zone",
    event: userTimeZoneUpdatedV1,
    runAs: "food",
    handler: (event) => userTimeZoneHandler(context.db, event),
  });
};
