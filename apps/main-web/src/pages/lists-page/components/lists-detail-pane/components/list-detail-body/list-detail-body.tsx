// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { toMemberListFamilyId } from "../../../../../../lists/calendar-event/to-member-list-family-id.js";
import { useListEventCreation } from "../../../../../../lists/calendar-event/use-list-event-creation.js";
import { useListLinks } from "../../../../../../lists/links/use-list-links.js";
import { toFamilyName } from "../../../../../../lists/to-family-name.js";
import type { ListsOutletContext } from "../../../../../../lists/types.js";
import { ListHeaderActions } from "../../../list-header-actions/list-header-actions.js";
import { ListEventSection } from "../../../list-event-section/list-event-section.js";
import { ListLinksSection } from "../../../list-links-section/list-links-section.js";
import { RenameListDialog } from "../../../rename-list-dialog/rename-list-dialog.js";
import { useListDetailScreen } from "../../../../../../lists/items/use-list-detail-screen.js";
import { ListDetailHeader } from "../list-detail-header/list-detail-header.js";
import { ListDetailStatus } from "../list-detail-status/list-detail-status.js";
import { ListItemAddField } from "../list-item-add-field/list-item-add-field.js";
import { ListItemNotice } from "../list-item-notice/list-item-notice.js";
import { ListItemRows } from "../list-item-rows/list-item-rows.js";
import { listDetailBodyStyle } from "./styles.js";
import type { ListDetailBodyProps } from "./types.js";

export const ListDetailBody = ({ listId }: ListDetailBodyProps) => {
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
  } = useListDetailScreen(listId);
  const families = useOutletContext<ListsOutletContext | undefined>()?.families ?? [];
  const eventCreation = useListEventCreation(listId);
  const [renaming, setRenaming] = useState(false);
  const loadedList = detail.resource.status === "ready" ? detail.resource.list : null;
  const readyList = isReady ? loadedList : null;
  const spaceName = toFamilyName(families, loadedList?.ownerFamilyId ?? null);
  const shoppingList = readyList?.listType === "shopping" ? readyList : null;
  const links = useListLinks(
    readyList?.id,
    toMemberListFamilyId(readyList?.ownerFamilyId ?? null, families),
    canEdit ? "edit" : "view",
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
      <ListItemRows
        listType={loadedList?.listType ?? "general"}
        groups={groups}
        readOnly={readOnly}
        assignees={assignees}
        handlers={{
          onToggle: (item, checked) => void actions.setChecked(item, checked),
          onStatus: (item, status) => void actions.setStatus(item, status),
          onAssignee: (item, assigneeUserId) => void actions.setAssignee(item, assigneeUserId),
          onEditText: (item, text) => void actions.setText(item, text),
          onTrash: (item) => void actions.trash(item),
        }}
      />
    );
  };

  return (
    <section data-testid="list-detail-body" style={listDetailBodyStyle}>
      {loadedList === null ? null : (
        <ListDetailHeader
          title={loadedList.title}
          mentions={loadedList.mentions}
          listType={loadedList.listType}
          spaceName={spaceName}
          viewOnly={readOnly}
          doneCount={groups.done.length}
          totalCount={items.state.items.length}
          actions={
            canManage ? (
              <ListHeaderActions
                listId={listId}
                ownerFamilyId={loadedList.ownerFamilyId}
                ownerName={spaceName}
              />
            ) : null
          }
          onRename={canEdit ? () => setRenaming(true) : undefined}
        />
      )}
      {items.state.notice === "none" ? null : (
        <ListItemNotice notice={items.state.notice} onDismiss={items.dismissNotice} />
      )}
      {isReady && !readOnly && loadedList !== null ? (
        <ListItemAddField
          key={`add-item-${listId}`}
          listId={listId}
          listType={loadedList.listType}
          onAdd={actions.add}
        />
      ) : null}
      {renderContent()}
      {shoppingList === null ? null : (
        <ListEventSection
          key={shoppingList.id}
          listId={shoppingList.id}
          listTitle={shoppingList.title}
          canCreate={canEdit}
          compact={false}
          creation={eventCreation}
          links={links}
        />
      )}
      {readyList === null ? null : (
        <ListLinksSection listId={readyList.id} links={links} variant="full" canEdit={canEdit} />
      )}
      {renaming && loadedList !== null ? (
        <RenameListDialog
          list={loadedList}
          onChanged={detail.applyList}
          onClose={() => setRenaming(false)}
        />
      ) : null}
    </section>
  );
};
