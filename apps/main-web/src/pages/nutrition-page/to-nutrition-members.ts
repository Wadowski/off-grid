// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FamilyMemberEntry } from "../../files/types.js";
import type { SessionUser } from "../../types.js";
import { toNutritionMember } from "./to-nutrition-member.js";
import type { NutritionMember } from "./types.js";

export const toNutritionMembers = (
  viewer: SessionUser,
  family: readonly FamilyMemberEntry[],
): NutritionMember[] => {
  const members = family.map((member) => toNutritionMember(member.userId, member.displayName));
  return family.some((member) => member.userId === viewer.id)
    ? members
    : [toNutritionMember(viewer.id, viewer.displayName), ...members];
};
