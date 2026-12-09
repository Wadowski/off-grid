// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Skeleton, Text } from "@offgrid/ui";
import { useOutletContext } from "react-router-dom";
import { findSharerGroup } from "../../../../notes/find-sharer-group.js";
import { useSharedNote } from "../../../../notes/use-shared-note.js";
import type { NotesOutletContext } from "../../../../notes/types.js";
import { SharedNoteBody } from "./components/shared-note-body/shared-note-body.js";
import { SharedNoteNotShared } from "./components/shared-note-not-shared/shared-note-not-shared.js";
import { sharedNoteReaderStyle } from "./styles.js";
import type { SharedNoteReaderProps } from "./types.js";

export const SharedNoteReader = ({ sharerId, noteId }: SharedNoteReaderProps) => {
  const { shared } = useOutletContext<NotesOutletContext>();
  const reader = useSharedNote(noteId, () => void shared.refresh());
  const sharer = findSharerGroup(shared.groups, sharerId);
  const listedInShared = sharer?.notes.some((note) => note.id === noteId) ?? false;
  const isNoLongerShared =
    reader.status === "notShared" || (shared.status === "ready" && !listedInShared);
  return (
    <div style={sharedNoteReaderStyle} data-testid="shared-note-reader">
      {reader.status === "loading" ? <Skeleton variant="block" width="100%" height="8rem" /> : null}
      {reader.status === "failed" ? (
        <div role="alert" data-testid="shared-note-error">
          <Text variant="error" textId="notes.shared.loadFailed" />
          <Button variant="secondary" onClick={reader.retry} data-testid="shared-note-retry">
            <Text variant="action" textId="notes.rail.retry" />
          </Button>
        </div>
      ) : null}
      {isNoLongerShared ? <SharedNoteNotShared /> : null}
      {!isNoLongerShared && reader.status === "ready" && reader.note !== null ? (
        <SharedNoteBody note={reader.note} sharerName={sharer?.sharedByDisplayName ?? null} />
      ) : null}
    </div>
  );
};
