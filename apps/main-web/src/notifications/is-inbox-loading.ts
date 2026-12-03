// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotificationsInbox } from "./inbox-store/types.js";

export const isInboxLoading = (inbox: NotificationsInbox): boolean =>
  inbox.status === "loading" && inbox.items.length === 0;
