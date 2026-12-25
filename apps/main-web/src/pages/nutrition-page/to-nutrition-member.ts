// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { initialsOf } from "@offgrid/ui";
import type { NutritionMember } from "./types.js";

export const toNutritionMember = (userId: string, displayName: string | null): NutritionMember => ({
  userId,
  name: displayName?.split(/\s+/)[0],
  initials: displayName ? initialsOf(displayName) : "?",
});
