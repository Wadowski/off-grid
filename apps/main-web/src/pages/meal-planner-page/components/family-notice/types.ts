// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "../../../../async-resource/types.js";
import type { MealPlanMember } from "../../../../food/types.js";

export type FamilyNoticeProps = {
  readonly status: AsyncStatus;
  readonly access: MealPlanMember["access"] | undefined;
  readonly onRetry: () => void;
};
