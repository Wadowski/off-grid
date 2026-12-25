// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { webListsClient } from "../api/web-api-client.js";
import type { ListFormErrorTextId, ListFormStatus } from "../forms/list-form/types.js";
import { isListVersionConflict } from "./is-list-version-conflict.js";
import type { ListDetail } from "./items/types.js";
import { notifyListsChanged } from "./notify-lists-changed.js";

export const useRenameList = (list: ListDetail, onChanged: (list: ListDetail) => void) => {
  const [status, setStatus] = useState<ListFormStatus>("idle");
  const [errorTextId, setErrorTextId] = useState<ListFormErrorTextId | null>(null);

  const rename = async (title: string): Promise<boolean> => {
    setStatus("submitting");
    setErrorTextId(null);
    try {
      onChanged(await webListsClient.updateList(list.id, { title, expectedVersion: list.version }));
      notifyListsChanged();
      setStatus("idle");
      return true;
    } catch (error) {
      let failure: ListFormErrorTextId = "lists.rename.failed";
      if (isListVersionConflict(error)) {
        failure = "lists.rename.conflict";
        await webListsClient.getList(list.id).then(onChanged, () => undefined);
      }
      setErrorTextId(failure);
      setStatus("failed");
      return false;
    }
  };

  return { status, errorTextId, rename };
};
