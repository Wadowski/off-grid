// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { PERSONAL_OWNER, SHARED_OWNER, TODO_OWNER } from "./constants.js";

export const isKnownNotesOwner = (owner: string, familyIds: readonly string[]): boolean =>
  owner === PERSONAL_OWNER ||
  owner === SHARED_OWNER ||
  owner === TODO_OWNER ||
  familyIds.includes(owner);
