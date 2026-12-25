// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListPane, ListPaneCardList, ListSummaryCard, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link, useOutletContext } from "react-router-dom";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { formatNoteTimestamp } from "../../../../notes/format-note-timestamp.js";
import { ListsListEmpty } from "../lists-list-pane/components/lists-list-empty/lists-list-empty.js";
import { ListsListError } from "../lists-list-pane/components/lists-list-error/lists-list-error.js";
import { ListsListSkeleton } from "../lists-list-pane/components/lists-list-skeleton/lists-list-skeleton.js";
import { LISTS_SHARED_CARD_TEST_IDS, LISTS_SHARED_TYPE_TEXT_IDS } from "./constants.js";
import type { ListsSharedPaneProps } from "./types.js";
import { MentionedText } from "../../../../mentions/components/mentioned-text/mentioned-text.js";

export const ListsSharedPane = ({ view, sharerId, selectedListId }: ListsSharedPaneProps) => {
  const { t, i18n } = useTranslation();
  const { shared } = useOutletContext<ListsOutletContext>();
  const group = shared.groups.find((candidate) => candidate.sharedByUserId === sharerId);

  const renderBody = () => {
    if (shared.status === "loading") {
      return <ListsListSkeleton />;
    }
    if (shared.status === "failed") {
      return <ListsListError onRetry={() => void shared.retry()} />;
    }
    if (group === undefined || group.lists.length === 0) {
      return <ListsListEmpty variant="shared" />;
    }
    return (
      <ListPaneCardList>
        {group.lists.map((list) => (
          <ListSummaryCard
            key={list.id}
            testIds={LISTS_SHARED_CARD_TEST_IDS}
            to={toListsPath({ view, listId: list.id })}
            selected={list.id === selectedListId}
            icon={list.listType === "shopping" ? "shopping_cart" : "checklist"}
            title={list.title}
            titleContent={
              list.mentions.length === 0 ? undefined : (
                <MentionedText text={list.title} mentions={list.mentions} />
              )
            }
            untitledTextId="lists.list.untitled"
            meta={
              <>
                <Text
                  variant="caption"
                  textId={LISTS_SHARED_TYPE_TEXT_IDS[list.listType]}
                  data-testid="shared-card-type"
                />
                <Text
                  variant="caption"
                  value={group.sharedByDisplayName}
                  data-testid="shared-list-card-label"
                />
              </>
            }
            timeLabel={formatNoteTimestamp(
              new Date(list.updatedAt),
              new Date(),
              i18n.language,
              t("lists.list.yesterday"),
            )}
            progress={null}
            sharedTextId="lists.list.shared"
            renderLink={(linkTo, linkProps) => <Link to={linkTo} {...linkProps} />}
          />
        ))}
      </ListPaneCardList>
    );
  };

  return (
    <ListPane label={t("lists.list.label")} testId="lists-shared-pane" frame="plain">
      {renderBody()}
    </ListPane>
  );
};
