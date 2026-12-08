// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { setPgUserContext } from "@offgrid/db";
import { applyUserNameChange, type UserNameChange } from "@offgrid/user-projection";
import { findAccountSourceVersion } from "../../infrastructure/account-names/find-account-source-version.js";
import { upsertAccountName } from "../../infrastructure/account-names/upsert-account-name.js";
import type { SubscriberClient } from "../../types.js";

export const applyAccountName = (client: SubscriberClient, change: UserNameChange): Promise<void> =>
  applyUserNameChange(client, change, {
    setUserContext: setPgUserContext,
    findSourceVersion: findAccountSourceVersion,
    write: upsertAccountName,
  });
