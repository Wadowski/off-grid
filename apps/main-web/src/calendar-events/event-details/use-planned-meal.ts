// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { listMealPlans } from "../../food/food-api.js";
import type { PlannedMealReference, PlannedMealState } from "./types.js";

export const usePlannedMeal = ({ itemId, date }: PlannedMealReference): PlannedMealState => {
  const [state, setState] = useState<PlannedMealState>({ status: "loading" });

  useEffect(() => {
    let current = true;
    setState({ status: "loading" });
    listMealPlans({ from: date, to: date })
      .then(({ plans }) => {
        const item = plans
          .flatMap((plan) => plan.items)
          .find((candidate) => candidate.id === itemId);
        if (current) {
          setState({ status: "ready", item });
        }
      })
      .catch(() => {
        if (current) {
          setState({ status: "ready", item: undefined });
        }
      });
    return () => {
      current = false;
    };
  }, [itemId, date]);

  return state;
};
