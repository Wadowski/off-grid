// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { AsyncStatus } from "../../../../async-resource/types.js";
import type { AssigneeSelection, MealPlanMember } from "../../../../food/types.js";

export type AssigneePickerProps = {
  readonly members: readonly MealPlanMember[];
  readonly status: AsyncStatus;
  readonly userId: string;
  readonly selection: AssigneeSelection;
  readonly onChange: (userId: string, servings: string | undefined) => void;
  readonly onRetry: () => void;
};
