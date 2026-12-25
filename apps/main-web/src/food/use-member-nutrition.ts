// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../async-resource/types.js";
import { getMemberNutrition } from "./food-api.js";
import type { LoadedNutrition } from "./types.js";

export const useMemberNutrition = (member: string | undefined, from: string, to: string) => {
  const [loaded, setLoaded] = useState<LoadedNutrition | undefined>(undefined);
  const [failed, setFailed] = useState(false);
  const wantedKey = `${member}:${from}:${to}`;
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    const request = ++latestRequest.current;
    setFailed(false);
    if (member === undefined) {
      return;
    }
    try {
      const nutrition = await getMemberNutrition({ member, from, to });
      if (request === latestRequest.current) {
        setLoaded({ key: `${member}:${from}:${to}`, nutrition });
      }
    } catch {
      if (request === latestRequest.current) {
        setFailed(true);
      }
    }
  }, [member, from, to]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const nutrition = loaded?.key === wantedKey ? loaded.nutrition : undefined;
  let status: AsyncStatus = nutrition === undefined ? "loading" : "ready";
  if (failed) {
    status = "failed";
  }

  return { nutrition, status, reload };
};
