// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListSummaryCard, Text, type ListCardProgress } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { formatNoteTimestamp } from "../../../../../../notes/format-note-timestamp.js";
import { toListCardValues } from "../../../../../../lists/to-list-card-values.js";
import { LISTS_LIST_CARD_TEST_IDS, LIST_TYPE_LABEL_TEXT_IDS } from "./constants.js";
import type { ListsListCardProps } from "./types.js";
import { MentionedText } from "../../../../../../mentions/components/mentioned-text/mentioned-text.js";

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
    <ListSummaryCard
      testIds={LISTS_LIST_CARD_TEST_IDS}
      to={to}
      selected={selected}
      icon={item.listType === "shopping" ? "shopping_cart" : "checklist"}
      title={item.title}
      titleContent={
        item.mentions.length === 0 ? undefined : (
          <MentionedText text={item.title} mentions={item.mentions} />
        )
      }
      untitledTextId="lists.list.untitled"
      meta={
        <>
          <Text
            variant="caption"
            textId={LIST_TYPE_LABEL_TEXT_IDS[item.listType]}
            data-testid="list-card-type"
          />
          {label === null ? (
            <Text variant="caption" textId="lists.rail.personal" data-testid="list-card-label" />
          ) : (
            <Text variant="caption" value={label} data-testid="list-card-label" />
          )}
          {item.itemCount > 0 ? (
            <Text
              variant="caption"
              textId="lists.list.items"
              values={{ count: item.itemCount }}
              data-testid="list-card-excerpt"
            />
          ) : (
            <Text variant="caption" textId="lists.list.noItems" data-testid="list-card-excerpt" />
          )}
        </>
      }
      timeLabel={timeLabel}
      progress={progress}
      sharedTextId={values.shared ? "lists.list.shared" : null}
      renderLink={(linkTo, linkProps) => <Link to={linkTo} {...linkProps} />}
    />
  );
};
