// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyMembershipSubscriptionOf } from "@offgrid/family-projection";
import type { NotesSubscriberContext } from "../../types.js";
import { familyMembershipHandler } from "./family-membership-handler.js";

export const registerFamilyMembershipSubscribers = (context: NotesSubscriberContext): void => {
  context.eventBus.subscribeToEvents({
    ...familyMembershipSubscriptionOf("notes"),
    handler: (event) => familyMembershipHandler(context.db, event),
  });
};
