// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { CreateFamilyStatus, FamilyAppearance, FamilySpace } from "../types.js";
import { createFamily } from "./create-family.js";
import { listFamilies } from "./list-families.js";
import type { AsyncStatus } from "../async-resource/types.js";

export const useFamilies = () => {
  const [families, setFamilies] = useState<readonly FamilySpace[]>([]);
  const [listStatus, setListStatus] = useState<AsyncStatus>("loading");
  const [createStatus, setCreateStatus] = useState<CreateFamilyStatus>("idle");
  const latestListRequest = useRef(0);
  const hasLoaded = useRef(false);

  const loadFamilies = useCallback(async () => {
    const request = ++latestListRequest.current;
    const isLatest = () => request === latestListRequest.current;
    // Keep the current list on a refresh: the shell unmounts its content while the
    // list is loading, which would remount the routes below it.
    if (!hasLoaded.current) {
      setListStatus("loading");
    }
    try {
      const list = await listFamilies();
      if (isLatest()) {
        hasLoaded.current = true;
        setFamilies(list);
        setListStatus("ready");
      }
    } catch {
      if (isLatest()) {
        setListStatus("failed");
      }
    }
  }, []);

  useEffect(() => {
    void loadFamilies();
  }, [loadFamilies]);

  const submitFamily = async (name: string, appearance?: FamilyAppearance): Promise<boolean> => {
    setCreateStatus("submitting");
    try {
      await createFamily(name, appearance);
      setCreateStatus("idle");
    } catch {
      setCreateStatus("failed");
      return false;
    }
    await loadFamilies();
    return true;
  };

  return { families, listStatus, createStatus, submitFamily, refreshFamilies: loadFamilies };
};
