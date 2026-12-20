// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MealRequestBody, MealVersionContent } from "../../types.js";

const toTranslation = (translation: { title: string; description?: string | undefined }) => ({
  title: translation.title,
  description: translation.description ?? null,
});

export const toMealVersionContent = (body: MealRequestBody): MealVersionContent => ({
  title: body.title,
  description: body.description ?? null,
  servings: body.servings,
  prepMinutes: body.prepMinutes ?? null,
  cookMinutes: body.cookMinutes ?? null,
  difficulty: body.difficulty ?? null,
  coverFileId: body.coverFileId ?? null,
  ingredients: body.ingredients.map((line) => ({
    ingredientId: line.ingredientId,
    quantity: line.quantity,
    note: line.note ?? null,
    optional: line.optional,
  })),
  steps: body.steps.map((step) => ({
    instruction: step.instruction,
    durationMinutes: step.durationMinutes ?? null,
    prepLeadTimeMinutes: step.prepLeadTimeMinutes ?? null,
    prepLabel: step.prepLabel ?? null,
  })),
  images: body.images.map((image) => ({ fileId: image.fileId, caption: image.caption ?? null })),
  translations: {
    ...(body.translations?.en === undefined ? {} : { en: toTranslation(body.translations.en) }),
    ...(body.translations?.pl === undefined ? {} : { pl: toTranslation(body.translations.pl) }),
  },
});
