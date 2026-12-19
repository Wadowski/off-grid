// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FAMILY_MEMBER_ROLE_EVENTS } from "../../constants.js";
import type { ListsSubscriberContext } from "../../types.js";
import { familyMemberRoleHandler } from "./family-member-role-handler.js";

export const registerFamilyMemberRoleSubscribers = (context: ListsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    name: "lists-family-member-role",
    events: FAMILY_MEMBER_ROLE_EVENTS,
    runAs: "lists",
    onFailure: "halt",
    handler: (event) => familyMemberRoleHandler(context.db, event),
  });
};
