// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { Fragment } from "react";
import { SectionHeading } from "../../../../../../lists/section-heading/section-heading.js";
import { NoteGridCard } from "../note-grid-card/note-grid-card.js";
import { NoteRow } from "../note-row/note-row.js";
import {
  recentNotesGridStyle,
  recentNotesListStyle,
  recentNotesSectionStyle,
  recentNotesSeparatorStyle,
} from "./styles.js";
import type { RecentNotesSectionProps } from "./types.js";

export const RecentNotesSection = ({
  owner,
  folder,
  notes,
  viewMode,
  hasMore,
  loadingMore,
  onLoadMore,
}: RecentNotesSectionProps) => (
  <section style={recentNotesSectionStyle} data-testid="recent-notes-section">
    <SectionHeading label={<Text variant="label" textId="notes.mobile.recentSection" />} />
    {viewMode === "grid" ? (
      <div style={recentNotesGridStyle}>
        {notes.map((note) => (
          <NoteGridCard key={note.id} owner={owner} folder={folder} note={note} />
        ))}
      </div>
    ) : (
      <div style={recentNotesListStyle}>
        {notes.map((note, index) => (
          <Fragment key={note.id}>
            {index === 0 ? null : <span aria-hidden="true" style={recentNotesSeparatorStyle} />}
            <NoteRow owner={owner} folder={folder} note={note} />
          </Fragment>
        ))}
      </div>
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
