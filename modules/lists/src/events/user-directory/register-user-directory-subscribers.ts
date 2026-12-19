// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { moduleUserNameSubscriptionsOf } from "@offgrid/user-projection";
import type { ListsSubscriberContext } from "../../types.js";
import { findUserDirectorySourceVersion } from "./find-user-directory-source-version.js";
import { writeUserDirectoryEntry } from "./write-user-directory-entry.js";

export const registerUserDirectorySubscribers = (context: ListsSubscriberContext): void => {
  const { created, profileUpdated } = moduleUserNameSubscriptionsOf(
    "lists-user-directory",
    "lists",
    context.db,
    { findSourceVersion: findUserDirectorySourceVersion, write: writeUserDirectoryEntry },
  );
  context.eventBus.subscribe(created);
  context.eventBus.subscribe(profileUpdated);
};
