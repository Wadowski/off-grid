// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { webListsClient } from "../api/web-api-client.js";
import type { ListFormStatus } from "../forms/list-form/types.js";
import { notifyListsChanged } from "./notify-lists-changed.js";
import type { ListDetail } from "./items/types.js";
import type { NewList } from "./types.js";

export const useCreateList = () => {
  const [status, setStatus] = useState<ListFormStatus>("idle");

  const create = async ({ title, listType, familyId }: NewList): Promise<ListDetail | null> => {
    setStatus("submitting");
    try {
      const list = await webListsClient.createList(
        { scope: familyId === null ? "personal" : "family", title, listType },
        familyId ?? undefined,
      );
      notifyListsChanged();
      setStatus("idle");
      return list;
    } catch {
      setStatus("failed");
      return null;
    }
  };

  return {
    status,
    errorTextId: status === "failed" ? ("lists.create.failed" as const) : null,
    create,
  };
};
