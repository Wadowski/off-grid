// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AccessGroup } from "@offgrid/access-control";
import type { NoteOwner } from "../../types.js";

export const noteOwnerGroup = (owner: NoteOwner): AccessGroup =>
  owner.ownerFamilyId === null
    ? { id: owner.ownerUserId ?? "", kind: "user" }
    : { id: owner.ownerFamilyId, kind: "family" };
