// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ActingContext, LinkOwner } from "../types.js";

export const isLinkRemovable = (owner: LinkOwner, acting: ActingContext): boolean =>
  owner.familyId === null
    ? owner.userId === acting.userId
    : owner.familyId === acting.familyId;
