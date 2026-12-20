// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ListCard, ListPane, ListPaneCardList, Tag, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { Link, useOutletContext } from "react-router-dom";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { formatNoteTimestamp } from "../../../../notes/format-note-timestamp.js";
import { ListsListEmpty } from "../lists-list-pane/components/lists-list-empty/lists-list-empty.js";
import { ListsListError } from "../lists-list-pane/components/lists-list-error/lists-list-error.js";
import { ListsListSkeleton } from "../lists-list-pane/components/lists-list-skeleton/lists-list-skeleton.js";
import {
  LISTS_SHARED_CARD_LABELS,
  LISTS_SHARED_CARD_TEST_IDS,
  LISTS_SHARED_TYPE_TEXT_IDS,
} from "./constants.js";
import type { ListsSharedPaneProps } from "./types.js";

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
          <ListCard
            key={list.id}
            labels={LISTS_SHARED_CARD_LABELS}
            testIds={LISTS_SHARED_CARD_TEST_IDS}
            to={toListsPath({ view, listId: list.id })}
            selected={list.id === selectedListId}
            label={group.sharedByDisplayName}
            timeLabel={formatNoteTimestamp(
              new Date(list.updatedAt),
              new Date(),
              i18n.language,
              t("lists.list.yesterday"),
            )}
            title={list.title}
            untitled={list.title.trim().length === 0}
            excerpt=""
            pinned={false}
            progress={null}
            tags={[]}
            shared
            badges={
              <Tag data-testid="shared-card-type">
                <Text variant="caption" textId={LISTS_SHARED_TYPE_TEXT_IDS[list.listType]} />
              </Tag>
            }
            actions={null}
            renderLink={(linkTo, linkProps) => <Link to={linkTo} {...linkProps} />}
          />
        ))}
      </ListPaneCardList>
    );
  };

  return (
    <ListPane label={t("lists.list.label")} testId="lists-shared-pane">
      {renderBody()}
    </ListPane>
  );
};
