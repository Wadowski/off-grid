// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AsyncResourceFailed } from "../../async-resource/async-resource-failed/async-resource-failed.js";
import { archiveFoodIngredient, updateFoodIngredient } from "../../food/food-api.js";
import { INGREDIENTS_PATH } from "../../food/constants.js";
import { toIngredientFormValues } from "../../food/to-ingredient-form-values.js";
import { toIngredientErrorTextId } from "../../food/to-ingredient-error-text-id.js";
import { toUpdateIngredientRequest } from "../../food/to-update-ingredient-request.js";
import { useFoodReferenceData } from "../../food/use-food-reference-data.js";
import { useIngredient } from "../../food/use-ingredient.js";
import type { IngredientErrorTextId, IngredientFormValues } from "../../food/types.js";
import { IngredientForm } from "../../forms/ingredient-form/ingredient-form.js";
import type { IngredientFormStatus } from "../../forms/ingredient-form/types.js";
import { useSession } from "../../session/use-session.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { ArchiveIngredientDialog } from "./components/archive-ingredient-dialog/archive-ingredient-dialog.js";
import { IngredientSummary } from "./components/ingredient-summary/ingredient-summary.js";
import { editIngredientPageStyle } from "./styles.js";

export const EditIngredientPage = () => {
  const { ingredientId = "" } = useParams();
  const navigate = useNavigate();
  const session = useSession();
  const reference = useFoodReferenceData();
  const ingredientState = useIngredient(ingredientId);
  const [saveStatus, setSaveStatus] = useState<IngredientFormStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<IngredientErrorTextId | undefined>(undefined);
  const [archiveOpen, setArchiveOpen] = useState(false);

  const ingredient = ingredientState.ingredient;
  const isCreator = session.status === "signedIn" && ingredient?.createdBy === session.user.id;
  const isLoading = reference.status === "loading" || ingredientState.status === "loading";
  const hasFailed = reference.status === "failed" || ingredientState.status === "failed";

  const handleSave = async (values: IngredientFormValues) => {
    if (ingredient === undefined || reference.reference === undefined) {
      return;
    }
    setSaveStatus("submitting");
    try {
      await updateFoodIngredient(
        ingredient.id,
        toUpdateIngredientRequest(values, ingredient, reference.reference.nutrients),
      );
      navigate(INGREDIENTS_PATH);
    } catch (failure) {
      setErrorTextId(toIngredientErrorTextId(failure));
      setSaveStatus("failed");
    }
  };

  const handleArchive = async () => {
    if (ingredient === undefined) {
      return;
    }
    try {
      await archiveFoodIngredient(ingredient.id);
      navigate(INGREDIENTS_PATH);
    } catch (failure) {
      setErrorTextId(toIngredientErrorTextId(failure));
      setArchiveOpen(false);
    }
  };

  const renderContent = () => {
    if (hasFailed) {
      return (
        <AsyncResourceFailed
          errorTextId="food.ingredients.errors.loadFailed"
          onRetry={() => {
            void reference.reload();
            void ingredientState.reload();
          }}
        />
      );
    }
    if (isLoading || ingredient === undefined || reference.reference === undefined) {
      return null;
    }
    if (!isCreator) {
      return (
        <IngredientSummary ingredient={ingredient} categories={reference.reference.categories} />
      );
    }
    return (
      <IngredientForm
        mode="edit"
        initialValues={toIngredientFormValues(ingredient, reference.reference.nutrients)}
        reference={reference.reference}
        status={saveStatus}
        errorTextId={errorTextId}
        onSubmit={handleSave}
        onLeave={() => navigate(INGREDIENTS_PATH)}
        archiveAction={
          <div>
            <Button
              type="button"
              variant="danger"
              data-testid="ingredient-archive"
              onClick={() => setArchiveOpen(true)}
            >
              <Text variant="action" textId="food.ingredients.form.archive" />
            </Button>
          </div>
        }
      />
    );
  };

  return (
    <PageColumn>
      <div style={editIngredientPageStyle}>
        <Text variant="heading" textId="food.ingredients.form.editHeading" />
        {renderContent()}
      </div>
      {archiveOpen ? (
        <ArchiveIngredientDialog
          onCancel={() => setArchiveOpen(false)}
          onConfirm={() => void handleArchive()}
        />
      ) : null}
    </PageColumn>
  );
};
