// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import type { FormEvent } from "react";
import { useState } from "react";
import { DiscardChangesDialog } from "../discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../discard-changes-dialog/use-discard-guard.js";
import { toggleCode } from "../../food/toggle-code.js";
import { isFormDirty } from "./is-form-dirty.js";
import { hasFormErrors } from "./has-form-errors.js";
import { validateIngredientForm } from "./validate-ingredient-form.js";
import { CheckboxGroup } from "./components/checkbox-group/checkbox-group.js";
import { IngredientCategoryField } from "./components/ingredient-category-field/ingredient-category-field.js";
import { IngredientNameField } from "./components/ingredient-name-field/ingredient-name-field.js";
import { IngredientUnitField } from "./components/ingredient-unit-field/ingredient-unit-field.js";
import { NutrientFields } from "./components/nutrient-fields/nutrient-fields.js";
import { INGREDIENT_NAME_INPUT_ID } from "./constants.js";
import { actionsStyle, columnsStyle, formStyle, sectionStyle } from "./styles.js";
import type { IngredientFormErrors, IngredientFormProps } from "./types.js";
import type {
  FoodIngredientCategory,
  IngredientFormValues,
  NutrientInput,
  UnitChoice,
} from "../../food/types.js";

export const IngredientForm = ({
  mode,
  initialValues,
  reference,
  status,
  errorTextId,
  onSubmit,
  onLeave,
  footer,
}: IngredientFormProps) => {
  const [values, setValues] = useState<IngredientFormValues>(initialValues);
  const [errors, setErrors] = useState<IngredientFormErrors>({ nutrients: {} });
  const [categories, setCategories] = useState(reference.categories);
  const guard = useDiscardGuard({ dirty: isFormDirty(values, initialValues), close: onLeave });

  const patch = (change: Partial<IngredientFormValues>) =>
    setValues((current) => ({ ...current, ...change }));

  const changeNutrient = (code: string, input: NutrientInput) =>
    setValues((current) => ({ ...current, nutrients: { ...current.nutrients, [code]: input } }));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validateIngredientForm(values);
    setErrors(nextErrors);
    if (hasFormErrors(nextErrors)) {
      document.getElementById(INGREDIENT_NAME_INPUT_ID)?.focus();
      return;
    }
    await onSubmit(values);
  };

  const handleCategoryAdded = (category: FoodIngredientCategory) => {
    setCategories((current) => [...current, category]);
    patch({ categoryCode: category.code });
  };

  return (
    <>
      <form data-testid="ingredient-form" style={formStyle} onSubmit={handleSubmit} noValidate>
        <div style={columnsStyle}>
          <div style={sectionStyle}>
            <IngredientNameField
              value={values.name}
              error={errors.name}
              onChange={(name) => patch({ name })}
            />
            <IngredientCategoryField
              categories={categories}
              value={values.categoryCode}
              error={errors.category}
              onChange={(categoryCode) => patch({ categoryCode })}
              onCategoryAdded={handleCategoryAdded}
            />
            <IngredientUnitField
              value={values.unitChoice}
              locked={mode === "edit"}
              onChange={(unitChoice: UnitChoice) => patch({ unitChoice })}
            />
          </div>
          <div style={sectionStyle}>
            <NutrientFields
              nutrients={reference.nutrients}
              values={values.nutrients}
              errors={errors.nutrients}
              onChange={changeNutrient}
            />
          </div>
          <div style={sectionStyle}>
            <CheckboxGroup
              headingTextId="food.ingredients.form.allergens"
              testIdPrefix="allergen"
              items={reference.allergens}
              selectedCodes={values.allergenCodes}
              onToggle={(code) =>
                setValues((current) => ({
                  ...current,
                  allergenCodes: toggleCode(current.allergenCodes, code),
                }))
              }
            />
            <CheckboxGroup
              headingTextId="food.ingredients.form.dietTypes"
              testIdPrefix="diet-type"
              items={reference.dietTypes}
              selectedCodes={values.dietTypeCodes}
              onToggle={(code) =>
                setValues((current) => ({
                  ...current,
                  dietTypeCodes: toggleCode(current.dietTypeCodes, code),
                }))
              }
            />
          </div>
        </div>
        <div role="status" data-testid="ingredient-form-status">
          {status === "failed" && errorTextId !== undefined ? (
            <Text variant="error" textId={errorTextId} />
          ) : null}
        </div>
        <div style={actionsStyle}>
          <Button
            type="button"
            variant="ghost"
            data-testid="ingredient-cancel"
            onClick={guard.requestClose}
          >
            <Text variant="action" textId="food.ingredients.form.cancel" />
          </Button>
          <Button
            type="submit"
            data-testid="ingredient-save"
            state={status === "submitting" ? "loading" : "idle"}
          >
            <Text variant="action" textId="food.ingredients.form.save" />
          </Button>
        </div>
        {footer}
      </form>
      {guard.confirmOpen ? (
        <DiscardChangesDialog onKeepEditing={guard.keepEditing} onDiscard={guard.discard} />
      ) : null}
    </>
  );
};
