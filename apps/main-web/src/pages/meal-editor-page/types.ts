// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Ref } from "react";
import type { FoodIngredient } from "../../food/types.js";
import type { DraftIngredientLine, MealDraft, MealEditorStep } from "../../meals/types.js";

export type MealEditorStatus = "loading" | "ready" | "failed";

export type MealEditorState = {
  readonly status: MealEditorStatus;
  readonly draft: MealDraft;
  readonly owned: boolean;
  readonly savedTitle: string | undefined;
  readonly saving: boolean;
  readonly saveFailed: boolean;
  readonly change: (patch: Partial<MealDraft>) => void;
  readonly addIngredient: (ingredient: FoodIngredient) => void;
  readonly save: () => Promise<void>;
  readonly branch: () => Promise<void>;
  readonly reload: () => void;
};

export type MealFieldsCardProps = {
  readonly draft: MealDraft;
  readonly disabled: boolean;
  readonly onChange: (patch: Partial<MealDraft>) => void;
};

export type MealIngredientsEditorProps = {
  readonly draft: MealDraft;
  readonly owned: boolean;
  readonly onChange: (patch: Partial<MealDraft>) => void;
  readonly onAdd: (ingredient: FoodIngredient) => void;
};

export type EditorIngredientRowProps = {
  readonly index: number;
  readonly name: string;
  readonly line: DraftIngredientLine;
  readonly owned: boolean;
  readonly onChange: (line: DraftIngredientLine) => void;
  readonly onRemove: () => void;
};

export type IngredientPickerProps = {
  readonly inputRef: Ref<HTMLInputElement>;
  readonly onAdd: (ingredient: FoodIngredient) => void;
};

export type MealStepsEditorProps = {
  readonly steps: readonly MealEditorStep[];
  readonly owned: boolean;
  readonly onChange: (patch: Partial<MealDraft>) => void;
};

export type EditorStepProps = {
  readonly number: number;
  readonly step: MealEditorStep;
  readonly owned: boolean;
  readonly onChange: (step: MealEditorStep) => void;
  readonly onRemove: () => void;
};

export type EarlyPrepFieldsProps = {
  readonly number: number;
  readonly step: MealEditorStep;
  readonly disabled: boolean;
  readonly onChange: (step: MealEditorStep) => void;
};

export type MealEditorPrimaryActionProps = {
  readonly editor: MealEditorState;
};
