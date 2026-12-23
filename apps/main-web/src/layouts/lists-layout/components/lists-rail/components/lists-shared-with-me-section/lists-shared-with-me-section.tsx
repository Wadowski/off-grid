// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SharedWithMeSection } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { ListsSharedLink } from "../lists-shared-link/lists-shared-link.js";
import { LIST_SHARED_WITH_ME_TEST_IDS } from "./constants.js";
import { canEditSharedList } from "./can-edit-shared-list.js";
import { toListSharedWithMeGroups } from "./to-list-shared-with-me-groups.js";
import type { ListsSharedWithMeSectionProps } from "./types.js";

export const ListsSharedWithMeSection = ({
  shared,
  selectedListId,
}: ListsSharedWithMeSectionProps) => {
  const { t } = useTranslation();
  const groups = toListSharedWithMeGroups(shared.groups);
  return (
    <SharedWithMeSection
      compactEmpty
      labels={{
        heading: "lists.rail.sharedWithMe",
        countTextId: "lists.shared.count",
        loadFailed: "lists.shared.loadFailed",
        emptyTitle: "lists.empty.shared.title",
        emptyHint: "lists.empty.shared.body",
        groupLabel: (name) => t("lists.shared.groupLabel", { name }),
      }}
      testIds={LIST_SHARED_WITH_ME_TEST_IDS}
      status={shared.status}
      groups={groups}
      count={groups.reduce((total, group) => total + group.items.length, 0)}
      onRetry={() => void shared.retry()}
      renderItem={(sharerId, item) => (
        <ListsSharedLink
          sharerId={sharerId}
          listId={item.id}
          title={item.title}
          canEdit={canEditSharedList(shared.groups, item.id)}
          selected={selectedListId === item.id}
        />
      )}
    />
  );
};
