// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealCard } from "../../meals/types.js";

export type DiscoveryDialog =
  { readonly kind: "filters" } | { readonly kind: "add"; readonly card: MealCard } | null;
