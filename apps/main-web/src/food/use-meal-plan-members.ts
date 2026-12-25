// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { listMealPlanAccess } from "./food-api.js";
import type { MealPlanMember, MealPlanMembers } from "./types.js";

export const useMealPlanMembers = (familyId: string | null): MealPlanMembers => {
  const [loadedFamilyId, setLoadedFamilyId] = useState<string | null>(null);
  const [members, setMembers] = useState<readonly MealPlanMember[]>([]);
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    if (familyId === null) {
      return;
    }
    const request = ++latestRequest.current;
    const isLatest = () => request === latestRequest.current;
    setStatus("loading");
    try {
      const list = await listMealPlanAccess();
      if (isLatest()) {
        setMembers(list.members);
        setLoadedFamilyId(familyId);
        setStatus("ready");
      }
    } catch {
      if (isLatest()) {
        setLoadedFamilyId(familyId);
        setStatus("failed");
      }
    }
  }, [familyId]);

  useEffect(() => {
    void reload();
  }, [reload]);

  if (familyId === null || loadedFamilyId !== familyId) {
    return { members: [], status: "loading", reload };
  }
  return { members, status, reload };
};
