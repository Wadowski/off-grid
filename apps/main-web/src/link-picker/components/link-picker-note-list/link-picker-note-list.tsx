// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useEditableSharedNotes } from "../../../notes/links/use-editable-shared-notes.js";
import { toEditableSharedNoteRows } from "../../../notes/links/to-editable-shared-note-rows.js";
import { useLinkableNotes } from "../../../notes/links/use-linkable-notes.js";
import { toLinkableNoteRows } from "../../../notes/links/to-linkable-note-rows.js";
import type { LinkPickerSourceProps } from "../../types.js";
import { LinkPickerLoadMore } from "../link-picker-load-more/link-picker-load-more.js";
import { LinkPickerSharedNotes } from "../link-picker-shared-notes/link-picker-shared-notes.js";
import { LinkPickerStatus } from "../link-picker-status/link-picker-status.js";
import { LinkPickerNoteRow } from "./components/link-picker-note-row/link-picker-note-row.js";
import { toNoteStatusProps } from "./to-note-status-props.js";

export const LinkPickerNoteList = ({
  searchText,
  familyId,
  linkedIds,
  linking,
  onChoose,
}: LinkPickerSourceProps) => {
  const notes = useLinkableNotes(searchText, familyId ?? undefined);
  const shared = useEditableSharedNotes();
  const rows = toLinkableNoteRows(notes.items, linkedIds);
  const sharedGroups = toEditableSharedNoteRows(shared.groups, searchText, linkedIds);
  const sharedCount = sharedGroups.reduce((total, group) => total + group.rows.length, 0);
  const status =
    shared.status === "loading" && rows.length === 0 && notes.status === "ready"
      ? "loading"
      : notes.status;
  const statusProps = toNoteStatusProps(
    status,
    rows.length + sharedCount,
    searchText.trim() !== "",
    notes.retry,
  );

  if (statusProps !== null && statusProps.kind !== "message") {
    return <LinkPickerStatus {...statusProps} />;
  }
  const emptyStatus = statusProps !== null && shared.status !== "failed" ? statusProps : null;

  return (
    <>
      {rows.length > 0 && sharedCount > 0 && (
        <Text variant="caption" textId="linkPicker.section.mine" />
      )}
      {rows.map((row) => (
        <LinkPickerNoteRow
          key={row.id}
          row={row}
          captionTextId={
            row.ownerKind === "personal" ? "linkPicker.owner.personal" : "linkPicker.owner.family"
          }
          disabled={linking}
          onChoose={() => onChoose(row.id, familyId, row.title)}
        />
      ))}
      <LinkPickerLoadMore
        hasMore={notes.hasMore}
        isLoadingMore={notes.isLoadingMore}
        loadMoreFailed={notes.loadMoreFailed}
        loadFailedTextId="linkPicker.loadFailed.note"
        loadMore={notes.loadMore}
      />
      {sharedGroups.length > 0 && (
        <LinkPickerSharedNotes
          groups={sharedGroups}
          disabled={linking}
          onChoose={(noteId, title) => onChoose(noteId, familyId, title)}
        />
      )}
      {shared.status === "failed" && (
        <LinkPickerStatus
          kind="failed"
          textId="linkPicker.loadFailed.sharedNote"
          onRetry={shared.retry}
        />
      )}
      {emptyStatus !== null && <LinkPickerStatus {...emptyStatus} />}
    </>
  );
};
