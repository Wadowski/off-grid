// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { listMealPlans } from "./food-api.js";
import type { FoodMealPlan } from "./types.js";

export const useMealPlans = (range: { from: string; to: string; familyId?: string | null }) => {
  const { from, to, familyId = null } = range;
  const [plans, setPlans] = useState<readonly FoodMealPlan[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const shownRange = useRef("");
  const latestRequest = useRef(0);
  const currentRange = useRef({ from, to, familyId });

  const reload = useCallback(async () => {
    const request = ++latestRequest.current;
    const wanted = currentRange.current;
    const requestedRange = `${wanted.familyId}:${wanted.from}:${wanted.to}`;
    if (shownRange.current !== requestedRange) {
      setStatus("loading");
    }
    try {
      const list = await listMealPlans({ from: wanted.from, to: wanted.to });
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
  }, []);

  useEffect(() => {
    currentRange.current = { from, to, familyId };
    void reload();
  }, [from, to, familyId, reload]);

  return { plans, status, reload };
};
