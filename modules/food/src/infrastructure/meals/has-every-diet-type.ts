// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const hasEveryDietType = (dietTypeCodes: readonly string[]) => ({
  AND: dietTypeCodes.map((dietTypeCode) => ({
    currentVersion: {
      ingredients: { every: { ingredient: { dietTypes: { some: { dietTypeCode } } } } },
    },
  })),
});
