// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { userProfileUpdatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { NOTIFICATIONS_MODULE_NAME } from "../../constants.js";
import { applyUserNameChange } from "./apply-user-name-change.js";

export const userProfileUpdatedSubscription = (db: ModuleDatabase) => ({
  name: "notifications-user-name-from-user-profile-updated",
  event: userProfileUpdatedV1,
  runAs: NOTIFICATIONS_MODULE_NAME,
  onFailure: "halt" as const,
  handler: (event: {
    readonly payload: { readonly userId: string; readonly displayName: string };
    readonly sourceVersion: number;
  }) =>
    db.$transaction((tx) =>
      applyUserNameChange(tx, {
        userId: event.payload.userId,
        displayName: event.payload.displayName,
        sourceVersion: event.sourceVersion,
      }),
    ),
});
