// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FormEvent } from "react";
import { useState } from "react";
import { Text } from "@offgrid/ui";
import { PHONE_CHROME_MEDIA_QUERY } from "../../constants.js";
import { UNIT_CHOICE_TEXT_IDS } from "../../food/unit-choice-text-ids.js";
import type {
  FoodIngredientCategory,
  IngredientFormValues,
  NutrientInput,
} from "../../food/types.js";
import { useMediaQuery } from "../../media/use-media-query.js";
import { DiscardChangesDialog } from "../discard-changes-dialog/discard-changes-dialog.js";
import { useDiscardGuard } from "../discard-changes-dialog/use-discard-guard.js";
import { ChipGroup } from "./components/chip-group/chip-group.js";
import { IngredientDetailsCard } from "./components/ingredient-details-card/ingredient-details-card.js";
import { IngredientFormActionBar } from "./components/ingredient-form-action-bar/ingredient-form-action-bar.js";
import { IngredientFormActions } from "./components/ingredient-form-actions/ingredient-form-actions.js";
import { IngredientFormHeader } from "./components/ingredient-form-header/ingredient-form-header.js";
import { IngredientFormSaveStatus } from "./components/ingredient-form-save-status/ingredient-form-save-status.js";
import { NutrientFields } from "./components/nutrient-fields/nutrient-fields.js";
import { INGREDIENT_NAME_INPUT_ID } from "./constants.js";
import { hasFormErrors } from "./has-form-errors.js";
import { isFormDirty } from "./is-form-dirty.js";
import { cardAreaStyle, columnsStyle, formStyle } from "./styles.js";
import { toggleCode } from "../../food/toggle-code.js";
import type { IngredientFormErrors, IngredientFormProps } from "./types.js";
import { validateIngredientForm } from "./validate-ingredient-form.js";

export const IngredientForm = ({
  mode,
  initialValues,
  reference,
  status,
  errorTextId,
  onSubmit,
  onLeave,
  archiveAction,
}: IngredientFormProps) => {
  const [values, setValues] = useState<IngredientFormValues>(initialValues);
  const [errors, setErrors] = useState<IngredientFormErrors>({ nutrients: {} });
  const [categories, setCategories] = useState(reference.categories);
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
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

  const saveStatus = <IngredientFormSaveStatus status={status} errorTextId={errorTextId} />;
  const actions = (
    <IngredientFormActions
      status={status}
      onCancel={guard.requestClose}
      phone={phone}
      archiveAction={phone ? undefined : archiveAction}
    />
  );

  return (
    <>
      <form
        data-testid="ingredient-form"
        style={formStyle(phone)}
        onSubmit={handleSubmit}
        noValidate
      >
        <div>
          <IngredientFormHeader
            title={
              <Text
                variant="heading"
                textId={
                  mode === "create"
                    ? "food.ingredients.form.newHeading"
                    : "food.ingredients.form.editHeading"
                }
              />
            }
            onBack={guard.requestClose}
            actions={phone ? undefined : actions}
          />
          {phone ? null : saveStatus}
        </div>
        <div style={columnsStyle(phone)}>
          <div style={cardAreaStyle(phone, "details")}>
            <IngredientDetailsCard
              mode={mode}
              values={values}
              errors={errors}
              categories={categories}
              onChange={patch}
              onCategoryAdded={handleCategoryAdded}
            />
          </div>
          <div style={cardAreaStyle(phone, "macros")}>
            <NutrientFields
              basisTextId={UNIT_CHOICE_TEXT_IDS[values.unitChoice].basis}
              nutrients={reference.nutrients}
              values={values.nutrients}
              errors={errors.nutrients}
              onChange={changeNutrient}
            />
          </div>
          <div style={cardAreaStyle(phone, "allergens")}>
            <ChipGroup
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
          </div>
          <div style={cardAreaStyle(phone, "diet")}>
            <ChipGroup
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
        {phone ? (
          <>
            {archiveAction}
            <IngredientFormActionBar>
              {saveStatus}
              {actions}
            </IngredientFormActionBar>
          </>
        ) : null}
      </form>
      {guard.confirmOpen ? (
        <DiscardChangesDialog onKeepEditing={guard.keepEditing} onDiscard={guard.discard} />
      ) : null}
    </>
  );
};
