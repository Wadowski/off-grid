// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NotificationItem } from "../notifications/inbox-store/types.js";

export const toNoteSharedIds = (items: readonly NotificationItem[]): string[] =>
  items.filter((item) => item.type === "note-shared").map((item) => item.id);
