// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import { useState } from "react";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import { useListDetailScreen } from "../../../../lists/items/use-list-detail-screen.js";
import type { ListItemHandlers } from "../lists-detail-pane/components/list-item-rows/types.js";
import { ListDetailStatus } from "../lists-detail-pane/components/list-detail-status/list-detail-status.js";
import { ListItemAddField } from "../lists-detail-pane/components/list-item-add-field/list-item-add-field.js";
import { ListItemNotice } from "../lists-detail-pane/components/list-item-notice/list-item-notice.js";
import { ListsMobileScreen } from "../lists-mobile-screen/lists-mobile-screen.js";
import { MobileAssigneeSheet } from "./components/mobile-assignee-sheet/mobile-assignee-sheet.js";
import { MobileItemRows } from "./components/mobile-item-rows/mobile-item-rows.js";
import { MobileItemViewToggle } from "./components/mobile-item-view-toggle/mobile-item-view-toggle.js";
import { MobileStatusSheet } from "./components/mobile-status-sheet/mobile-status-sheet.js";
import type { ListsMobileDetailProps, MobileDetailSheet, MobileDetailTab } from "./types.js";

export const ListsMobileDetail = ({ listId, view }: ListsMobileDetailProps) => {
  const screen = useListDetailScreen(listId);
  const [tab, setTab] = useState<MobileDetailTab>("open");
  const [sheet, setSheet] = useState<MobileDetailSheet | null>(null);
  const {
    detail,
    items,
    actions,
    assignees,
    readOnly,
    groups,
    isLoading,
    isFailed,
    isReady,
    retryAll,
  } = screen;
  const list = detail.resource.status === "ready" ? detail.resource.list : null;
  const listType = list?.listType ?? "general";

  const handlers: ListItemHandlers = {
    onToggle: (item, checked) => void actions.setChecked(item, checked),
    onStatus: (item, status) => void actions.setStatus(item, status),
    onAssignee: (item, assigneeUserId) => void actions.setAssignee(item, assigneeUserId),
    onEditText: (item, text) => void actions.setText(item, text),
    onTrash: (item) => void actions.trash(item),
  };

  const renderTitle = () =>
    list === null || list.title.length === 0 ? (
      <Text variant="heading" textId="lists.list.untitled" />
    ) : (
      <Text variant="heading" value={list.title} />
    );

  const renderContent = () => {
    if (isLoading) {
      return <ListDetailStatus status="loading" onRetry={retryAll} />;
    }
    if (isFailed) {
      return <ListDetailStatus status="failed" onRetry={retryAll} />;
    }
    if (items.state.items.length === 0) {
      return <ListDetailStatus status="empty" onRetry={retryAll} />;
    }
    return (
      <>
        <MobileItemViewToggle
          listType={listType}
          tab={tab}
          openCount={groups.open.length}
          doneCount={groups.done.length}
          onChange={setTab}
        />
        <MobileItemRows
          items={tab === "open" ? groups.open : groups.done}
          readOnly={readOnly}
          assignees={assignees}
          handlers={handlers}
          onOpenStatus={(item) => setSheet({ kind: "status", item })}
          onOpenAssignee={(item) => setSheet({ kind: "assignee", item })}
        />
      </>
    );
  };

  const renderSheet = () => {
    if (sheet === null) {
      return null;
    }
    const close = () => setSheet(null);
    if (sheet.kind === "status") {
      return (
        <MobileStatusSheet
          item={sheet.item}
          onSelect={(status) => handlers.onStatus(sheet.item, status)}
          onClose={close}
        />
      );
    }
    return (
      <MobileAssigneeSheet
        item={sheet.item}
        assignees={assignees}
        onSelect={(assigneeUserId) => handlers.onAssignee(sheet.item, assigneeUserId)}
        onClose={close}
      />
    );
  };

  return (
    <ListsMobileScreen
      title={renderTitle()}
      subtitle={
        list === null ? null : (
          <Tag tone={listType === "shopping" ? "accent" : "neutral"}>
            <Text
              variant="caption"
              textId={listType === "shopping" ? "lists.rail.shopping" : "lists.rail.general"}
            />
          </Tag>
        )
      }
      backTo={toListsPath({ view })}
      testId="lists-mobile-detail"
    >
      {items.state.notice === "none" ? null : (
        <ListItemNotice notice={items.state.notice} onDismiss={items.dismissNotice} />
      )}
      {renderContent()}
      {isReady && !readOnly ? <ListItemAddField onAdd={actions.add} /> : null}
      {renderSheet()}
    </ListsMobileScreen>
  );
};
