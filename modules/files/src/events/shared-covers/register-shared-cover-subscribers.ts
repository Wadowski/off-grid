// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FilesSubscriberContext } from "../../types.js";
import { sharedCoverSubscription } from "./shared-cover-subscription.js";

export const registerSharedCoverSubscribers = (context: FilesSubscriberContext): void => {
  context.eventBus.subscribeToEvents(sharedCoverSubscription(context.db));
};
