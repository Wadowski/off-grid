// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { NoteGridCard } from "../note-grid-card/note-grid-card.js";
import { NoteRow } from "../note-row/note-row.js";
import { folderNotesGridStyle, folderNotesListStyle, folderNotesSectionStyle } from "./styles.js";
import type { FolderNotesSectionProps } from "./types.js";

export const FolderNotesSection = ({
  owner,
  folder,
  notes,
  viewMode,
  hasMore,
  loadingMore,
  onLoadMore,
}: FolderNotesSectionProps) => (
  <section style={folderNotesSectionStyle} data-testid="recent-notes-section">
    {viewMode === "grid" ? (
      <div style={folderNotesGridStyle}>
        {notes.map((note) => (
          <NoteGridCard key={note.id} owner={owner} folder={folder} note={note} />
        ))}
      </div>
    ) : (
      <ul style={folderNotesListStyle}>
        {notes.map((note) => (
          <NoteRow key={note.id} owner={owner} folder={folder} note={note} />
        ))}
      </ul>
    )}
    {hasMore ? (
      <Button
        variant="secondary"
        onClick={onLoadMore}
        state={loadingMore ? "loading" : "idle"}
        data-testid="recent-load-more"
      >
        <Text variant="action" textId="notes.mobile.loadMore" />
      </Button>
    ) : null}
  </section>
);
