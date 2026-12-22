// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useListItemActions } from "../../../../../../lists/items/use-list-item-actions.js";
import { useListAssignees } from "../../../../../../lists/items/use-list-assignees.js";
import { useListDetail } from "../../../../../../lists/items/use-list-detail.js";
import { useListItems } from "../../../../../../lists/items/use-list-items.js";
import { useListReadOnly } from "../../../../../../lists/items/use-list-read-only.js";
import { toListItemGroups } from "../../../../../../lists/items/to-list-item-groups.js";
import { ListDetailHeader } from "../list-detail-header/list-detail-header.js";
import { ListDetailStatus } from "../list-detail-status/list-detail-status.js";
import { ListItemAddField } from "../list-item-add-field/list-item-add-field.js";
import { ListItemNotice } from "../list-item-notice/list-item-notice.js";
import { ListItemRows } from "../list-item-rows/list-item-rows.js";
import { listDetailBodyStyle } from "./styles.js";
import type { ListDetailBodyProps } from "./types.js";

export const ListDetailBody = ({ listId }: ListDetailBodyProps) => {
  const detail = useListDetail(listId);
  const items = useListItems(listId);
  const actions = useListItemActions(listId, items);
  const assignees = useListAssignees(listId);
  const readOnly = useListReadOnly(listId);
  const groups = toListItemGroups(items.state.items);
  const isLoading = detail.resource.status === "loading" || items.state.status === "loading";
  const isFailed = detail.resource.status === "failed" || items.state.status === "failed";
  const isReady = !isLoading && !isFailed && detail.resource.status === "ready";
  const retryAll = () => {
    void detail.retry();
    void items.reload();
  };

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
        />
      ) : null}
      {items.state.notice === "none" ? null : (
        <ListItemNotice notice={items.state.notice} onDismiss={items.dismissNotice} />
      )}
      {renderContent()}
      {isReady && !readOnly ? <ListItemAddField onAdd={actions.add} /> : null}
    </section>
  );
};
