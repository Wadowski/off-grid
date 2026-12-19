// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyMemberRemovedV1 } from "@offgrid/contracts";
import { familyMembershipSubscriptionOf } from "@offgrid/family-projection";
import type { ListsSubscriberContext } from "../../types.js";
import { familyMembershipHandler } from "./family-membership-handler.js";
import { removeSharesOfFormerMember } from "./remove-shares-of-former-member.js";

export const registerFamilyMembershipSubscribers = (context: ListsSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    ...familyMembershipSubscriptionOf("lists"),
    handler: (event) => familyMembershipHandler(context.db, event),
  });
  context.eventBus.subscribe({
    name: "lists-sharer-left-family",
    event: familyMemberRemovedV1,
    runAs: "lists",
    onFailure: "halt",
    handler: (event) => removeSharesOfFormerMember(context.db, event),
  });
};
