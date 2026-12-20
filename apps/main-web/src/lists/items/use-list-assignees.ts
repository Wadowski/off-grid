// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { toAssigneeOptions } from "./to-assignee-options.js";
import type { ListItemAssigneeOption } from "./types.js";

export const useListAssignees = (listId: string | null): readonly ListItemAssigneeOption[] => {
  const [options, setOptions] = useState<readonly ListItemAssigneeOption[]>([]);

  useEffect(() => {
    setOptions([]);
    if (listId === null) {
      return;
    }
    let active = true;
    webListsClient.listListShares(listId).then(
      (page) => {
        if (active) {
          setOptions(toAssigneeOptions(page.shares));
        }
      },
      () => undefined,
    );
    return () => {
      active = false;
    };
  }, [listId]);

  return options;
};
