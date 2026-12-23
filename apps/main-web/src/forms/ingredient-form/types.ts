// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type {
  FoodReferenceData,
  IngredientErrorTextId,
  IngredientFormValues,
} from "../../food/types.js";

export type IngredientFormStatus = "idle" | "submitting" | "failed";

export type IngredientFormMode = "create" | "edit";

export type IngredientFormProps = {
  readonly mode: IngredientFormMode;
  readonly initialValues: IngredientFormValues;
  readonly reference: FoodReferenceData;
  readonly status: IngredientFormStatus;
  readonly errorTextId?: IngredientErrorTextId;
  readonly onSubmit: (values: IngredientFormValues) => Promise<void>;
  readonly onLeave: () => void;
  readonly archiveAction?: ReactNode;
};

export type IngredientFormErrors = {
  readonly name?: IngredientErrorTextId;
  readonly category?: IngredientErrorTextId;
  readonly nutrients: Readonly<Record<string, IngredientErrorTextId>>;
};
