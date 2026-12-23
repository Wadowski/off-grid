// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { webFoodClient } from "../../api/web-api-client.js";
import type { FoodIngredient } from "../../food/types.js";
import { EMPTY_MEAL_DRAFT } from "../../meals/constants.js";
import { loadMealForEditing } from "../../meals/load-meal-for-editing.js";
import { toCreateMealRequest } from "../../meals/to-create-meal-request.js";
import { toDraftLine } from "../../meals/to-draft-line.js";
import { toDraftValues } from "../../meals/to-draft-values.js";
import { toMealDraft } from "../../meals/to-meal-draft.js";
import type { MealDraft } from "../../meals/types.js";
import type { MealEditorState, MealEditorStatus } from "./types.js";

export const useMealEditor = (
  mealId: string | undefined,
  currentUserId: string | undefined,
): MealEditorState => {
  const navigate = useNavigate();
  const [draft, setDraft] = useState<MealDraft>(EMPTY_MEAL_DRAFT);
  const [status, setStatus] = useState<MealEditorStatus>(
    mealId === undefined ? "ready" : "loading",
  );
  const [owned, setOwned] = useState(true);
  const [baseVersion, setBaseVersion] = useState<number | undefined>(undefined);
  const [savedTitle, setSavedTitle] = useState<string | undefined>(undefined);
  const [saving, setSaving] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  const reload = useCallback(() => {
    if (mealId === undefined) {
      return;
    }
    setStatus("loading");
    loadMealForEditing(mealId, currentUserId)
      .then((loaded) => {
        setDraft(toMealDraft(loaded));
        setOwned(loaded.owned);
        setBaseVersion(loaded.baseVersion);
        setSavedTitle(loaded.values.title);
        setStatus("ready");
      })
      .catch(() => setStatus("failed"));
  }, [mealId, currentUserId]);

  useEffect(() => {
    reload();
  }, [reload]);

  const change = (patch: Partial<MealDraft>) => setDraft((current) => ({ ...current, ...patch }));

  const addIngredient = (ingredient: FoodIngredient) =>
    setDraft((current) => ({
      ...current,
      ingredients: [...current.ingredients, toDraftLine(ingredient)],
      names: new Map(current.names).set(ingredient.id, ingredient.name),
    }));

  const submit = async (send: () => Promise<string>) => {
    setSaving(true);
    setSaveFailed(false);
    try {
      navigate(await send());
    } catch {
      setSaveFailed(true);
    } finally {
      setSaving(false);
    }
  };

  const save = () =>
    submit(async () => {
      const request = toCreateMealRequest(toDraftValues(draft));
      if (mealId !== undefined && owned && baseVersion !== undefined) {
        await webFoodClient.publishMealVersion(mealId, { ...request, basedOnVersion: baseVersion });
        return `/meals/${mealId}`;
      }
      const meal = await webFoodClient.createMeal(request);
      return `/meals/${meal.id}`;
    });

  const branch = async () => {
    if (mealId === undefined || baseVersion === undefined) {
      return;
    }
    await submit(async () => {
      const forked = await webFoodClient.forkMealVersion(mealId, baseVersion);
      return `/meals/${forked.id}/edit`;
    });
  };

  return {
    status,
    draft,
    owned,
    savedTitle,
    saving,
    saveFailed,
    change,
    addIngredient,
    save,
    branch,
    reload,
  };
};
