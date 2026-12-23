// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealCard } from "../../../../meals/types.js";

export type MealCardViewProps = {
  readonly card: MealCard;
  readonly onAddToPlan: (card: MealCard) => void;
};
