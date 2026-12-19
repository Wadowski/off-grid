// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EmptyState, MobileListHeader, MobileListStatus, Text } from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import { NOTES_ROUTE_ROOT } from "../../../../notes/constants.js";
import { findSharerGroup } from "../../../../notes/find-sharer-group.js";
import type { NotesOutletContext } from "../../../../notes/types.js";
import {
  mobileFolderListHeaderLabels,
  mobileFolderListHeaderTestIds,
  mobileFolderListStatusLabels,
  mobileFolderListStatusTestIds,
} from "../mobile-folder-list/constants.js";
import { renderMobileListLink } from "../../render-mobile-list-link.js";
import { SharedNoteRow } from "./components/shared-note-row/shared-note-row.js";
import { sharedNotesListRowsStyle, sharedNotesListStyle } from "./styles.js";
import type { SharedNotesListProps } from "./types.js";

export const SharedNotesList = ({ sharerId }: SharedNotesListProps) => {
  const { shared } = useOutletContext<NotesOutletContext>();
  const group = findSharerGroup(shared.groups, sharerId);
  const count = group?.notes.length ?? 0;
  return (
    <section style={sharedNotesListStyle} data-testid="shared-notes-list">
      <MobileListHeader
        labels={mobileFolderListHeaderLabels}
        testIds={mobileFolderListHeaderTestIds}
        backTo={NOTES_ROUTE_ROOT}
        renderLink={renderMobileListLink}
        title={
          group === null ? (
            <Text variant="heading" textId="notes.rail.sharedWithMe" />
          ) : (
            <Text variant="heading" value={group.sharedByDisplayName} />
          )
        }
        subtitle={<Text variant="caption" textId="notes.shared.sharerCount" values={{ count }} />}
      />
      {shared.status === "loading" ? (
        <MobileListStatus
          labels={mobileFolderListStatusLabels}
          testIds={mobileFolderListStatusTestIds}
          state={{ kind: "loading" }}
        />
      ) : null}
      {shared.status === "failed" ? (
        <MobileListStatus
          labels={mobileFolderListStatusLabels}
          testIds={mobileFolderListStatusTestIds}
          state={{ kind: "failed", onRetry: () => void shared.retry() }}
        />
      ) : null}
      {shared.status === "ready" && (group === null || count === 0) ? (
        <EmptyState
          testId="shared-notes-empty"
          titleTextId="notes.empty.shared.title"
          hintTextId="notes.empty.shared.body"
          hintVariant="body"
          iconName="group"
          role="status"
        />
      ) : null}
      {shared.status === "ready" && group !== null && count > 0 ? (
        <div style={sharedNotesListRowsStyle}>
          {group.notes.map((note) => (
            <SharedNoteRow key={note.id} sharerId={sharerId} note={note} />
          ))}
        </div>
      ) : null}
    </section>
  );
};
