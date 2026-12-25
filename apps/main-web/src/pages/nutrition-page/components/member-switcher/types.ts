// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { NutritionMember } from "../../types.js";

export type MemberSwitcherProps = {
  readonly members: readonly NutritionMember[];
  readonly memberId: string | undefined;
  readonly wide: boolean;
  readonly onSelect: (userId: string) => void;
};
