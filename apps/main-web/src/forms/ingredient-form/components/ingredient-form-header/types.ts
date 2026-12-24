// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type IngredientFormHeaderProps = {
  readonly title: ReactNode;
  readonly onBack?: () => void;
  readonly actions?: ReactNode;
};
