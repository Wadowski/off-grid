// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { withUserContext, type ModuleDatabase, type ModuleTransaction } from "@offgrid/db";
import { applyUserNameChange } from "./apply-user-name-change.js";
import { userNameSubscriptionsOf } from "./user-name-subscriptions-of.js";
import type { UserNameTableAccess } from "./types.js";

export const moduleUserNameSubscriptionsOf = (
  prefix: string,
  runAs: string,
  db: ModuleDatabase,
  access: UserNameTableAccess<ModuleTransaction>,
) => {
  const store = { ...access, setUserContext: withUserContext };
  return userNameSubscriptionsOf({
    prefix,
    runAs,
    onFailure: "halt",
    handle: (change) => db.$transaction((tx) => applyUserNameChange(tx, change, store)),
  });
};
