// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { familyIdSchema } from "@offgrid/contracts";
import type { Drive } from "../../files/types.js";
import { toOwnerScope } from "../to-owner-scope.js";
import type { NoteOwner } from "../types.js";

export const toNoteFamilyId = (owner: NoteOwner): Drive["familyId"] => {
  const scope = toOwnerScope(owner);
  return scope.familyId === undefined ? null : familyIdSchema.parse(scope.familyId);
};
