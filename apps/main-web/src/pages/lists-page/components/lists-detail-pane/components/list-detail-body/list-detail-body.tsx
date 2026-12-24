// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useOutletContext } from "react-router-dom";
import { toMemberListFamilyId } from "../../../../../../lists/calendar-event/to-member-list-family-id.js";
import { useListEventCreation } from "../../../../../../lists/calendar-event/use-list-event-creation.js";
import { useListLinks } from "../../../../../../lists/links/use-list-links.js";
import type { ListsOutletContext } from "../../../../../../lists/types.js";
import { ListEventButton } from "../../../list-event-button/list-event-button.js";
import { ListEventSection } from "../../../list-event-section/list-event-section.js";
import { ListLinksSection } from "../../../list-links-section/list-links-section.js";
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
    canCreateEvent,
    groups,
    isLoading,
    isFailed,
    isReady,
    retryAll,
  } = useListDetailScreen(listId);
  const families = useOutletContext<ListsOutletContext | undefined>()?.families ?? [];
  const eventCreation = useListEventCreation(listId);
  const readyList = isReady && detail.resource.status === "ready" ? detail.resource.list : null;
  const shoppingList = readyList?.listType === "shopping" ? readyList : null;
  const links = useListLinks(
    readyList?.id,
    toMemberListFamilyId(readyList?.ownerFamilyId ?? null, families),
    canCreateEvent ? "edit" : "view",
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
      {detail.resource.status === "ready" ? (
        <ListDetailHeader
          title={detail.resource.list.title}
          listType={detail.resource.list.listType}
          action={
            shoppingList === null || !canCreateEvent ? undefined : (
              <ListEventButton
                variant="primary"
                isPreparing={eventCreation.isPreparing}
                onCreate={eventCreation.start}
              />
            )
          }
        />
      ) : null}
      {items.state.notice === "none" ? null : (
        <ListItemNotice notice={items.state.notice} onDismiss={items.dismissNotice} />
      )}
      {shoppingList === null ? null : (
        <ListEventSection
          key={shoppingList.id}
          listId={shoppingList.id}
          listTitle={shoppingList.title}
          listFamilyId={links.familyId}
          canCreate={canCreateEvent}
          showCreateButton={false}
          creation={eventCreation}
          links={links}
        />
      )}
      {renderContent()}
      {isReady && !readOnly && detail.resource.status === "ready" ? (
        <ListItemAddField
          key={`add-item-${listId}`}
          listId={listId}
          listType={detail.resource.list.listType}
          onAdd={actions.add}
        />
      ) : null}
      {readyList === null ? null : (
        <ListLinksSection
          listId={readyList.id}
          links={links}
          variant="full"
          canEdit={canCreateEvent}
        />
      )}
    </section>
  );
};
