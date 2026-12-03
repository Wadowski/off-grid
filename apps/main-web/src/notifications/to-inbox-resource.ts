// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { toAsyncResource } from "../async-resource/to-async-resource.js";
import type { AsyncResource } from "../async-resource/types.js";
import type { NotificationItem, NotificationsInbox } from "./inbox-store/types.js";
import { isInboxLoading } from "./is-inbox-loading.js";

export const toInboxResource = (
  inbox: NotificationsInbox,
): AsyncResource<readonly NotificationItem[]> =>
  toAsyncResource(isInboxLoading(inbox) ? "loading" : "ready", inbox.items);
