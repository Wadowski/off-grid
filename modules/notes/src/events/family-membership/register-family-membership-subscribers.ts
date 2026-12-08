// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyMembershipSubscriptionOf } from "@offgrid/family-projection";
import { FAMILY_MEMBER_ROLE_EVENTS } from "../../constants.js";
import type { NotesSubscriberContext } from "../../types.js";
import { familyMemberRoleHandler } from "./family-member-role-handler.js";
import { familyMembershipHandler } from "./family-membership-handler.js";

export const registerFamilyMembershipSubscribers = (context: NotesSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    ...familyMembershipSubscriptionOf("notes"),
    handler: (event) => familyMembershipHandler(context.db, event),
  });
  context.eventBus.subscribeToEvents({
    name: "notes-family-member-role",
    events: FAMILY_MEMBER_ROLE_EVENTS,
    runAs: "notes",
    onFailure: "halt",
    handler: (event) => familyMemberRoleHandler(context.db, event),
  });
};
