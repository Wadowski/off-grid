// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLinkableNotes } from "../../../notes/links/use-linkable-notes.js";
import { toLinkableNoteRows } from "../../../notes/links/to-linkable-note-rows.js";
import type { LinkPickerSourceProps } from "../../types.js";
import { LinkPickerLoadMore } from "../link-picker-load-more/link-picker-load-more.js";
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
  const rows = toLinkableNoteRows(notes.items, linkedIds);
  const statusProps = toNoteStatusProps(
    notes.status,
    rows.length,
    searchText.trim() !== "",
    notes.retry,
  );

  if (statusProps !== null) {
    return <LinkPickerStatus {...statusProps} />;
  }
  return (
    <>
      {rows.map((row) => (
        <LinkPickerNoteRow
          key={row.id}
          row={row}
          disabled={linking}
          onChoose={() => onChoose(row.id, familyId)}
        />
      ))}
      <LinkPickerLoadMore
        hasMore={notes.hasMore}
        isLoadingMore={notes.isLoadingMore}
        loadMoreFailed={notes.loadMoreFailed}
        loadFailedTextId="linkPicker.loadFailed.note"
        loadMore={notes.loadMore}
      />
    </>
  );
};
