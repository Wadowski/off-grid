// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ActingContext, LinkOwner } from "../types.js";

export const isOwnedBy = (owner: LinkOwner, acting: ActingContext): boolean =>
  (acting.familyId !== null && owner.familyId === acting.familyId) ||
  (owner.userId !== null && owner.userId === acting.userId);
