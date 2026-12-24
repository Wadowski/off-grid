// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useRef, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { notifyListsChanged } from "../notify-lists-changed.js";
import type { CreateListStatus, CreatedList, NewListInput } from "./types.js";

export const useCreateList = () => {
  const [status, setStatus] = useState<CreateListStatus>("idle");
  const saving = useRef(false);

  const create = useCallback(
    async ({ title, listType, familyId }: NewListInput): Promise<CreatedList | null> => {
      if (saving.current) {
        return null;
      }
      saving.current = true;
      setStatus("saving");
      try {
        const list = await webListsClient.createList(
          { scope: familyId === null ? "personal" : "family", title, listType },
          familyId ?? undefined,
        );
        setStatus("idle");
        notifyListsChanged();
        return list;
      } catch {
        setStatus("failed");
        return null;
      } finally {
        saving.current = false;
      }
    },
    [],
  );

  return { status, create };
};
