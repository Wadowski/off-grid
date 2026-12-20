// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListCard, Tag, Text, type ListCardProgress } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { formatNoteTimestamp } from "../../../../../../notes/format-note-timestamp.js";
import { toListCardValues } from "../../../../../../lists/to-list-card-values.js";
import {
  LISTS_LIST_CARD_LABELS,
  LISTS_LIST_CARD_TEST_IDS,
  LIST_TYPE_LABEL_TEXT_IDS,
} from "./constants.js";
import type { ListsListCardProps } from "./types.js";

export const ListsListCard = ({ item, label, to, selected }: ListsListCardProps) => {
  const { t, i18n } = useTranslation();
  const values = toListCardValues(item);
  const progress: ListCardProgress | null =
    values.progress === null
      ? null
      : {
          done: values.progress.done,
          total: values.progress.total,
          label: t("lists.list.progress", values.progress),
        };
  const timeLabel = formatNoteTimestamp(
    values.updatedAt,
    new Date(),
    i18n.language,
    t("lists.list.yesterday"),
  );

  return (
    <ListCard
      labels={LISTS_LIST_CARD_LABELS}
      testIds={LISTS_LIST_CARD_TEST_IDS}
      to={to}
      selected={selected}
      label={label}
      timeLabel={timeLabel}
      title={item.title}
      untitled={item.title.trim().length === 0}
      excerpt={
        item.itemCount > 0
          ? t("lists.list.items", { count: item.itemCount })
          : t("lists.list.noItems")
      }
      pinned={false}
      progress={progress}
      tags={[]}
      shared={values.shared}
      badges={
        <Tag data-testid="list-card-type">
          <Text variant="caption" textId={LIST_TYPE_LABEL_TEXT_IDS[item.listType]} />
        </Tag>
      }
      actions={null}
      renderLink={(linkTo, linkProps) => <Link to={linkTo} {...linkProps} />}
    />
  );
};
