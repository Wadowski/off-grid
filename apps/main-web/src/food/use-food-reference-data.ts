// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { loadFoodReferenceData } from "./food-api.js";
import type { FoodReferenceData, FoodReferenceState } from "./types.js";

export const useFoodReferenceData = (): FoodReferenceState => {
  const [reference, setReference] = useState<FoodReferenceData | undefined>(undefined);
  const [status, setStatus] = useState<AsyncStatus>("loading");

  const reload = useCallback(async () => {
    setStatus("loading");
    try {
      setReference(await loadFoodReferenceData());
      setStatus("ready");
    } catch {
      setStatus("failed");
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { reference, status, reload };
};
