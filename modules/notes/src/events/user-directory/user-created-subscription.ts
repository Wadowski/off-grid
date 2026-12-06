// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { userCreatedV1 } from "@offgrid/contracts";
import type { ModuleDatabase } from "@offgrid/db";
import { applyUserDirectoryChange } from "./apply-user-directory-change.js";

export const userCreatedSubscription = (db: ModuleDatabase) => ({
  name: "notes-user-directory-from-user-created",
  event: userCreatedV1,
  runAs: "notes",
  onFailure: "halt" as const,
  handler: (event: {
    readonly payload: { readonly userId: string; readonly displayName: string };
    readonly sourceVersion: number;
  }) =>
    db.$transaction((tx) =>
      applyUserDirectoryChange(tx, {
        userId: event.payload.userId,
        displayName: event.payload.displayName,
        sourceVersion: event.sourceVersion,
      }),
    ),
});
