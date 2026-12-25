// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MentionCandidate } from "@offgrid/mentions";

export const toListMentionableList = (users: readonly MentionCandidate[]) => ({
  users: users.map((user) => ({ userId: user.userId, displayName: user.displayName })),
});
