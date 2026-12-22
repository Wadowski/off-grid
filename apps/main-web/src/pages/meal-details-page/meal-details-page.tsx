// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MealIngredientLine, MealStepRow, Text, VersionHistory } from "@offgrid/ui";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AsyncResourceFailed } from "../../async-resource/async-resource-failed/async-resource-failed.js";
import { PageColumn } from "../../layouts/page-column/page-column.js";
import { loadMealDetailsPage } from "../../meals/meal-api.js";
import type { MealDetailsPageData } from "../../meals/meal-api.js";
import { Button } from "@offgrid/ui";
import { mealDetailsPageStyle } from "./styles.js";

export const MealDetailsPage = () => {
  const { mealId = "" } = useParams();
  const navigate = useNavigate();
  const [page, setPage] = useState<MealDetailsPageData | undefined>(undefined);
  const [failed, setFailed] = useState(false);

  const load = useCallback(() => {
    setFailed(false);
    loadMealDetailsPage(mealId)
      .then(setPage)
      .catch(() => setFailed(true));
  }, [mealId]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <PageColumn>
      <div style={mealDetailsPageStyle}>
        {failed ? (
          <AsyncResourceFailed errorTextId="food.ingredients.errors.loadFailed" onRetry={load} />
        ) : null}
        {page === undefined ? null : <MealDetailsBody page={page} />}
        {page === undefined ? null : (
          <Button variant="secondary" onClick={() => navigate(`/meals/${mealId}/edit`)}>
            <Text variant="action" textId="food.mealDetails.edit" />
          </Button>
        )}
      </div>
    </PageColumn>
  );
};

const MealDetailsBody = ({ page }: { readonly page: MealDetailsPageData }) => {
  const { details, versions } = page;
  return (
    <>
      <Text variant="heading" value={details.title} />
      {details.description === undefined ? null : (
        <Text variant="body" value={details.description} />
      )}
      <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" }}>
        {details.ingredients.map((ingredient) => (
          <MealIngredientLine
            key={ingredient.ingredientId}
            name={ingredient.name}
            quantityLabel={String(ingredient.displayQuantity)}
            unitLabel={ingredient.displayUnitLabel}
          />
        ))}
      </ul>
      <ol style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "12px" }}>
        {details.steps.map((step, index) => (
          <MealStepRow
            key={`${index}-${step.instruction}`}
            number={index + 1}
            instruction={step.instruction}
            prep={step.prep}
          />
        ))}
      </ol>
      <VersionHistory versions={versions} />
    </>
  );
};
