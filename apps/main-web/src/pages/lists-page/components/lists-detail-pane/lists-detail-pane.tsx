// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { ListDetailBody } from "./components/list-detail-body/list-detail-body.js";
import { listsDetailPaneStyle } from "./styles.js";
import type { ListsDetailPaneProps } from "./types.js";

export const ListsDetailPane = ({ listId }: ListsDetailPaneProps) => {
  const { t } = useTranslation();
  return (
    <div
      role="region"
      style={listsDetailPaneStyle}
      aria-label={t("lists.detail.label")}
      data-testid="lists-detail-pane"
      data-list-id={listId ?? undefined}
    >
      {listId === null ? (
        <Text variant="caption" textId="lists.list.detailPlaceholder" />
      ) : (
        <ListDetailBody key={listId} listId={listId} />
      )}
    </div>
  );
};
