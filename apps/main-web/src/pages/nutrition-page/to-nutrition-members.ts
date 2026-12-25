// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { initialsOf } from "@offgrid/ui";
import type { FamilyMemberEntry } from "../../files/types.js";
import type { SessionUser } from "../../types.js";
import type { NutritionMember } from "./types.js";

const memberOf = (userId: string, displayName: string | null): NutritionMember => ({
  userId,
  name: displayName?.split(/\s+/)[0],
  initials: initialsOf(displayName ?? ""),
});

export const toNutritionMembers = (
  viewer: SessionUser,
  family: readonly FamilyMemberEntry[],
): NutritionMember[] =>
  family.some((member) => member.userId === viewer.id)
    ? family.map((member) => memberOf(member.userId, member.displayName))
    : [
        memberOf(viewer.id, viewer.displayName),
        ...family.map((member) => memberOf(member.userId, member.displayName)),
      ];
