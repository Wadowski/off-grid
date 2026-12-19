// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

const MAX_CODE_LENGTH = 64;

export const toIngredientCategoryCode = (name: string): string | null => {
  const code = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, MAX_CODE_LENGTH)
    .replace(/_+$/, "");
  return /^[a-z][a-z0-9_]*$/.test(code) ? code : null;
};
