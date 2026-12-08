// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { userCreatedV1, userProfileUpdatedV1 } from "@offgrid/contracts";
import type { Subscription } from "@offgrid/event-bus";
import { userNameChangeOf } from "./user-name-change-of.js";
import type { UserNameSubscriptionsOptions } from "./types.js";

export const userNameSubscriptionsOf = (
  options: UserNameSubscriptionsOptions,
): {
  readonly created: Subscription<typeof userCreatedV1>;
  readonly profileUpdated: Subscription<typeof userProfileUpdatedV1>;
} => {
  const base = {
    runAs: options.runAs,
    ...(options.onFailure === undefined ? {} : { onFailure: options.onFailure }),
  };
  return {
    created: {
      ...base,
      name: `${options.prefix}-from-user-created`,
      event: userCreatedV1,
      handler: (event, context) => options.handle(userNameChangeOf(event), context),
    },
    profileUpdated: {
      ...base,
      name: `${options.prefix}-from-user-profile-updated`,
      event: userProfileUpdatedV1,
      handler: (event, context) => options.handle(userNameChangeOf(event), context),
    },
  };
};
