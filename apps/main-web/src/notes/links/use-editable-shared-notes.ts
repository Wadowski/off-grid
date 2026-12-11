// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import type { AsyncStatus } from "../../async-resource/types.js";
import { loadSharedWithMe } from "../load-shared-with-me.js";
import type { EditableSharedNotesState, SharedNotesGroup } from "../types.js";

export const useEditableSharedNotes = (): EditableSharedNotesState => {
  const [status, setStatus] = useState<AsyncStatus>("loading");
  const [groups, setGroups] = useState<readonly SharedNotesGroup[]>([]);
  const latestRequest = useRef(0);

  const load = useCallback(async () => {
    const request = ++latestRequest.current;
    setStatus("loading");
    try {
      const loaded = await loadSharedWithMe();
      if (request === latestRequest.current) {
        setGroups(loaded);
        setStatus("ready");
      }
    } catch {
      if (request === latestRequest.current) {
        setStatus("failed");
      }
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { status, groups, retry: load };
};
