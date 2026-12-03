// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ENTITY_LINK_GROUP_ORDER } from "../constants.js";
import type { EntityLinkGroupData, EntityLinkItem } from "./types.js";

export const groupEntityLinks = (items: readonly EntityLinkItem[]): EntityLinkGroupData[] =>
  ENTITY_LINK_GROUP_ORDER.map((entityType) => ({
    entityType,
    items: items.filter((item) => item.entityType === entityType),
  })).filter((group) => group.items.length > 0);
