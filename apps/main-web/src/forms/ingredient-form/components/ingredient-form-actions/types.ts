// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { IngredientFormStatus } from "../../types.js";

export type IngredientFormActionsProps = {
  readonly status: IngredientFormStatus;
  readonly onCancel: () => void;
  readonly phone: boolean;
  readonly archiveAction?: ReactNode;
};
