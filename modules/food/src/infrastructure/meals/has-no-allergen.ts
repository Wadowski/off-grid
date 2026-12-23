// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const hasNoAllergen = (allergenCodes: readonly string[]) => ({
  currentVersion: {
    ingredients: {
      none: {
        ingredient: { allergens: { some: { allergenCode: { in: [...allergenCodes] } } } },
      },
    },
  },
});
