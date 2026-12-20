// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useRef, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import type { ListDetailResource } from "./types.js";

export const useListDetail = (listId: string | null) => {
  const [resource, setResource] = useState<ListDetailResource>({ status: "loading" });
  const latestRequest = useRef(0);

  const load = useCallback(async (): Promise<void> => {
    if (listId === null) {
      return;
    }
    const token = ++latestRequest.current;
    setResource({ status: "loading" });
    try {
      const list = await webListsClient.getList(listId);
      if (token === latestRequest.current) {
        setResource({ status: "ready", list });
      }
    } catch {
      if (token === latestRequest.current) {
        setResource({ status: "failed" });
      }
    }
  }, [listId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { resource, retry: load };
};
