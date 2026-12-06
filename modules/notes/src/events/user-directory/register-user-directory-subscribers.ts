// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotesSubscriberContext } from "../../types.js";
import { userCreatedSubscription } from "./user-created-subscription.js";
import { userProfileUpdatedSubscription } from "./user-profile-updated-subscription.js";

export const registerUserDirectorySubscribers = (context: NotesSubscriberContext): void => {
  context.eventBus.subscribe(userCreatedSubscription(context.db));
  context.eventBus.subscribe(userProfileUpdatedSubscription(context.db));
};
