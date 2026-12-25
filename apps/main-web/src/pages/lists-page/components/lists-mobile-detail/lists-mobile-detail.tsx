// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toMemberListFamilyId } from "../../../../lists/calendar-event/to-member-list-family-id.js";
import { useListEventCreation } from "../../../../lists/calendar-event/use-list-event-creation.js";
import { useListLinks } from "../../../../lists/links/use-list-links.js";
import { toFamilyName } from "../../../../lists/to-family-name.js";
import type { ListsOutletContext } from "../../../../lists/types.js";
import { ListHeaderActions } from "../list-header-actions/list-header-actions.js";
import { ListEventSection } from "../list-event-section/list-event-section.js";
import { ListLinksSection } from "../list-links-section/list-links-section.js";
import { ListRenameButton } from "../list-rename-button/list-rename-button.js";
import { RenameListDialog } from "../rename-list-dialog/rename-list-dialog.js";
import { toListsPath } from "../../../../lists/to-lists-path.js";
import { useListDetailScreen } from "../../../../lists/items/use-list-detail-screen.js";
import type { ListItemHandlers } from "../lists-detail-pane/components/list-item-rows/types.js";
import { ListDetailStatus } from "../lists-detail-pane/components/list-detail-status/list-detail-status.js";
import { ListItemNotice } from "../lists-detail-pane/components/list-item-notice/list-item-notice.js";
import { MobileDetailTopBar } from "./components/mobile-detail-top-bar/mobile-detail-top-bar.js";
import { MobileAssigneeSheet } from "./components/mobile-assignee-sheet/mobile-assignee-sheet.js";
import { MobileItemAddField } from "./components/mobile-item-add-field/mobile-item-add-field.js";
import { MobileItemRows } from "./components/mobile-item-rows/mobile-item-rows.js";
import { MobileItemViewToggle } from "./components/mobile-item-view-toggle/mobile-item-view-toggle.js";
import { MobileItemSheet } from "./components/mobile-item-sheet/mobile-item-sheet.js";
import {
  mobileDetailAddBarStyle,
  mobileDetailBodyStyle,
  mobileDetailMetaStyle,
  mobileDetailScreenStyle,
} from "./styles.js";
import type { ListsMobileDetailProps, MobileDetailSheet, MobileDetailTab } from "./types.js";
import { MentionedText } from "../../../../mentions/components/mentioned-text/mentioned-text.js";

export const ListsMobileDetail = ({ listId, view }: ListsMobileDetailProps) => {
  const screen = useListDetailScreen(listId);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [tab, setTab] = useState<MobileDetailTab>("open");
  const [sheet, setSheet] = useState<MobileDetailSheet | null>(null);
  const [renaming, setRenaming] = useState(false);
  const {
    detail,
    items,
    actions,
    assignees,
    readOnly,
    canEdit,
    canManage,
    groups,
    isLoading,
    isFailed,
    isReady,
    retryAll,
  } = screen;
  const list = detail.resource.status === "ready" ? detail.resource.list : null;
  const listType = list?.listType ?? "general";
  const families = useOutletContext<ListsOutletContext | undefined>()?.families ?? [];
  const eventCreation = useListEventCreation(listId);
  const readyList = isReady ? list : null;
  const links = useListLinks(
    readyList?.id,
    toMemberListFamilyId(readyList?.ownerFamilyId ?? null, families),
    canEdit ? "edit" : "view",
  );
  const familyName = toFamilyName(families, list?.ownerFamilyId ?? null);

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
      <Text variant="heading">
        <MentionedText text={list.title} mentions={list.mentions} />
      </Text>
    );

  const showsLinks = tab === "links";

  const renderItems = () => {
    if (items.state.items.length === 0) {
      return <ListDetailStatus status="empty" onRetry={retryAll} />;
    }
    return (
      <MobileItemRows
        items={tab === "done" ? groups.done : groups.open}
        readOnly={readOnly}
        assignees={assignees}
        handlers={handlers}
        editingItemId={editingItemId}
        onStopEditing={() => setEditingItemId(null)}
        onOpenActions={(item) => setSheet({ kind: "actions", item })}
        onOpenAssignee={(item) => setSheet({ kind: "assignee", item })}
      />
    );
  };

  const renderContent = () => {
    if (isLoading) {
      return <ListDetailStatus status="loading" onRetry={retryAll} />;
    }
    if (isFailed) {
      return <ListDetailStatus status="failed" onRetry={retryAll} />;
    }
    return (
      <>
        <MobileItemViewToggle
          listType={listType}
          tab={tab}
          openCount={groups.open.length}
          doneCount={groups.done.length}
          linkCount={links.status === "ready" ? links.items.length : null}
          onChange={setTab}
        />
        {showsLinks ? (
          <ListLinksSection listId={listId} links={links} variant="compact" canEdit={canEdit} />
        ) : (
          renderItems()
        )}
      </>
    );
  };

  const renderSheet = () => {
    if (sheet === null) {
      return null;
    }
    const close = () => setSheet(null);
    if (sheet.kind === "actions") {
      return (
        <MobileItemSheet
          item={sheet.item}
          assignees={assignees}
          handlers={handlers}
          onAssign={() => setSheet({ kind: "assignee", item: sheet.item })}
          onEdit={() => setEditingItemId(sheet.item.id)}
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
    <section style={mobileDetailScreenStyle} data-testid="lists-mobile-detail">
      <MobileDetailTopBar
        title={renderTitle()}
        backTo={toListsPath({ view })}
        trailing={
          list === null ? null : (
            <>
              {canEdit ? <ListRenameButton onClick={() => setRenaming(true)} /> : null}
              {canManage ? (
                <ListHeaderActions
                  listId={listId}
                  ownerFamilyId={list.ownerFamilyId}
                  ownerName={familyName}
                />
              ) : null}
            </>
          )
        }
      />
      <div style={mobileDetailBodyStyle}>
        {list === null ? null : (
          <div className="og-meta-list" style={mobileDetailMetaStyle}>
            <Text
              variant="caption"
              textId={listType === "shopping" ? "lists.rail.shopping" : "lists.rail.general"}
            />
            {familyName === null ? null : <Text variant="caption" value={familyName} />}
            {readOnly ? <Text variant="caption" textId="lists.shared.viewOnly" /> : null}
          </div>
        )}
        {items.state.notice === "none" ? null : (
          <ListItemNotice notice={items.state.notice} onDismiss={items.dismissNotice} />
        )}
        {renderContent()}
        {isReady && !showsLinks && list?.listType === "shopping" ? (
          <ListEventSection
            key={list.id}
            listId={list.id}
            listTitle={list.title}
            canCreate={canEdit}
            compact
            creation={eventCreation}
            links={links}
          />
        ) : null}
      </div>
      {isReady && !showsLinks && !readOnly && list !== null ? (
        <div style={mobileDetailAddBarStyle}>
          <MobileItemAddField
            key={`add-item-${listId}`}
            listId={listId}
            listType={list.listType}
            onAdd={actions.add}
          />
        </div>
      ) : null}
      {renderSheet()}
      {renaming && list !== null ? (
        <RenameListDialog
          list={list}
          onChanged={detail.applyList}
          onClose={() => setRenaming(false)}
        />
      ) : null}
    </section>
  );
};
