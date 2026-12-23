// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

export type IngredientFormCardProps = {
  readonly titleTextId: ParseKeys;
  readonly headingId?: string;
  readonly children: ReactNode;
};
