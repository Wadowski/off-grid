// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { EventBus } from "@offgrid/event-bus";
import { userNameSubscriptionsOf } from "@offgrid/user-projection";
import { applyAccountName } from "./apply-account-name.js";

export const registerAccountNameSubscribers = (eventBus: EventBus): void => {
  const { created, profileUpdated } = userNameSubscriptionsOf({
    prefix: "family-account-name",
    runAs: "family",
    handle: (change, { tx }) => applyAccountName(tx, change),
  });
  eventBus.subscribe(created);
  eventBus.subscribe(profileUpdated);
};
