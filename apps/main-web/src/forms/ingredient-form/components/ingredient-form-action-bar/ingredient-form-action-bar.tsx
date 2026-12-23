// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { formActionBarScrollCss, formActionBarStyle } from "./styles.js";
import type { IngredientFormActionBarProps } from "./types.js";

export const IngredientFormActionBar = ({ children }: IngredientFormActionBarProps) => (
  <div style={formActionBarStyle} data-testid="ingredient-action-bar">
    <style>{formActionBarScrollCss}</style>
    {children}
  </div>
);
