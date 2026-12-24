// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AsyncResourceFailed } from "../../async-resource/async-resource-failed/async-resource-failed.js";
import { createFoodIngredient } from "../../food/food-api.js";
import { EMPTY_INGREDIENT_FORM_VALUES } from "../../food/empty-ingredient-form-values.js";
import { toCreateIngredientRequest } from "../../food/to-create-ingredient-request.js";
import { toIngredientErrorTextId } from "../../food/to-ingredient-error-text-id.js";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import type { IngredientErrorTextId, IngredientFormValues } from "../../food/types.js";
import { IngredientFormHeader } from "../../forms/ingredient-form/components/ingredient-form-header/ingredient-form-header.js";
import { IngredientForm } from "../../forms/ingredient-form/ingredient-form.js";
import type { IngredientFormStatus } from "../../forms/ingredient-form/types.js";
import { INGREDIENTS_PATH } from "../../food/constants.js";
import { newIngredientPageStyle } from "./styles.js";

export const NewIngredientPage = () => {
  const navigate = useNavigate();
  const { reference, status, reload } = useFoodReferenceData();
  const [saveStatus, setSaveStatus] = useState<IngredientFormStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<IngredientErrorTextId | undefined>(undefined);

  const handleSubmit = async (values: IngredientFormValues) => {
    if (reference === undefined) {
      return;
    }
    setSaveStatus("submitting");
    try {
      await createFoodIngredient(toCreateIngredientRequest(values, reference.nutrients));
      navigate(INGREDIENTS_PATH);
    } catch (failure) {
      setErrorTextId(toIngredientErrorTextId(failure));
      setSaveStatus("failed");
    }
  };

  return (
    <div style={newIngredientPageStyle}>
      {reference === undefined ? (
        <>
          <IngredientFormHeader
            title={<Text variant="heading" textId="food.ingredients.form.newHeading" />}
          />
          {status === "failed" ? (
            <AsyncResourceFailed
              errorTextId="food.ingredients.errors.loadFailed"
              onRetry={reload}
            />
          ) : null}
        </>
      ) : (
        <IngredientForm
          mode="create"
          initialValues={EMPTY_INGREDIENT_FORM_VALUES}
          reference={reference}
          status={saveStatus}
          errorTextId={errorTextId}
          onSubmit={handleSubmit}
          onLeave={() => navigate(INGREDIENTS_PATH)}
        />
      )}
    </div>
  );
};
