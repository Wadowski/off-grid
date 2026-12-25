// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyMemberRoleSubscriptionOf } from "@offgrid/family-projection";
import type { ListsSubscriberContext } from "../../types.js";
import { familyMemberRoleHandler } from "./family-member-role-handler.js";

export const registerFamilyMemberRoleSubscribers = (context: ListsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    ...familyMemberRoleSubscriptionOf("lists"),
    handler: (event) => familyMemberRoleHandler(context.db, event),
  });
};
