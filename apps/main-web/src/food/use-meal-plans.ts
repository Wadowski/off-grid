// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { listMealPlans } from "./food-api.js";
import type { FoodMealPlan } from "./types.js";

export const useMealPlans = (range: { from: string; to: string }) => {
  const { from, to } = range;
  const [plans, setPlans] = useState<readonly FoodMealPlan[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const shownRange = useRef("");
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latestRequest.current;
    const requestedRange = `${from}:${to}`;
    if (shownRange.current !== requestedRange) {
      setStatus("loading");
    }
    try {
      const list = await listMealPlans({ from, to });
      if (request === latestRequest.current) {
        shownRange.current = requestedRange;
        setPlans(list.plans);
        setStatus("ready");
      }
    } catch {
      if (request === latestRequest.current) {
        shownRange.current = "";
        setStatus("failed");
      }
    }
  }, [from, to]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { plans, status, reload };
};
