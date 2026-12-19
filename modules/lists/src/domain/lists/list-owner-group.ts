// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessGroup } from "@offgrid/access-control";
import type { ListOwner } from "../../types.js";

export const listOwnerGroup = (owner: ListOwner): AccessGroup => {
  if (owner.ownerFamilyId !== null) {
    return { id: owner.ownerFamilyId, kind: "family" };
  }
  return { id: owner.ownerUserId ?? "", kind: "user" };
};
