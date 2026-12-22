// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { listMealPlans } from "./food-api.js";
import type { FoodMealPlan } from "./types.js";

export const useMealPlans = (range: { from: string; to: string }) => {
  const { from, to } = range;
  const [plans, setPlans] = useState<readonly FoodMealPlan[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");

  const reload = useCallback(async () => {
    setStatus("loading");
    try {
      const list = await listMealPlans({ from, to });
      setPlans(list.plans);
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, [from, to]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { plans, status, reload };
};
