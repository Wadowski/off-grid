// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type DroppedFile = {
  readonly name: string;
  readonly text: string;
  readonly sizeBytes: number;
};

export type RouteTransitionRecord = {
  motion: string;
  newPageSeconds: number | null;
  newViewSeconds: number | null;
  mainAnimationName: string | null;
};

export type RouteCodeReleaseGate = {
  readonly open: () => void;
  readonly promise: Promise<void>;
};

export type KnownList = { id: string; version: number };

export type ListsScenario = { lists: Map<string, KnownList>; items: Map<string, string> };

export type IngredientKey = "food" | "foodOther";

export type ListedIngredient = {
  id: string;
  name: string;
  createdBy: string;
  categoryCode: string;
};

export type StoredIngredient = ListedIngredient & {
  nutrients: { code: string; amount: number }[];
  allergenCodes: string[];
  dietTypeCodes: string[];
};
