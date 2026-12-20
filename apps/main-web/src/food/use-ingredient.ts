// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { getFoodIngredient } from "./food-api.js";
import type { FoodIngredient, IngredientState } from "./types.js";

export const useIngredient = (ingredientId: string): IngredientState => {
  const [ingredient, setIngredient] = useState<FoodIngredient | undefined>(undefined);
  const [status, setStatus] = useState<AsyncStatus>("loading");

  const reload = useCallback(async () => {
    setStatus("loading");
    try {
      setIngredient(await getFoodIngredient(ingredientId));
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, [ingredientId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ingredient, status, reload };
};
