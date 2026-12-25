// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useEffect, useState } from "react";
import { webListsClient } from "../../api/web-api-client.js";
import { listFamilyMembers } from "../../families/list-family-members.js";
import { useListsChanged } from "../use-lists-changed.js";
import { toAssigneeOptions } from "./to-assignee-options.js";
import type { ListItemAssigneeOption } from "./types.js";

export const useListAssignees = (
  listId: string | null,
  familyId: string | null,
): readonly ListItemAssigneeOption[] => {
  const [options, setOptions] = useState<readonly ListItemAssigneeOption[]>([]);
  const [revision, setRevision] = useState(0);
  const reload = useCallback(() => setRevision((current) => current + 1), []);

  useListsChanged(reload);

  useEffect(() => {
    setOptions([]);
  }, [listId]);

  useEffect(() => {
    if (listId === null) {
      return;
    }
    let active = true;
    const members = familyId === null ? Promise.resolve([]) : listFamilyMembers(familyId);
    void Promise.all([
      members.catch(() => []),
      webListsClient.listListShares(listId).then(
        (page) => page.shares,
        () => [],
      ),
    ]).then(([loadedMembers, shares]) => {
      if (active) {
        setOptions(toAssigneeOptions(loadedMembers, shares));
      }
    });
    return () => {
      active = false;
    };
  }, [listId, familyId, revision]);

  return options;
};
