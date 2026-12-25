// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealPlanMember } from "../../../../../../food/types.js";

export type AssigneeRowProps = {
  readonly member: MealPlanMember;
  readonly isSelf: boolean;
  readonly servings: string | undefined;
  readonly onChange: (servings: string | undefined) => void;
};
