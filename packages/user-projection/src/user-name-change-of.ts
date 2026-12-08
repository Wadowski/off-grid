// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { UserNameChange, UserNameEvent } from "./types.js";

export const userNameChangeOf = (event: UserNameEvent): UserNameChange => ({
  userId: event.payload.userId,
  displayName: event.payload.displayName,
  sourceVersion: event.sourceVersion,
});
