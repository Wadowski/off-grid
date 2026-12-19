// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const isIngredientEditor = (createdBy: string, actorUserId: string): boolean =>
  createdBy === actorUserId;
