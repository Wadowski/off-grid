// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useIsNarrow } from "../../../../../../media/use-is-narrow.js";
import { revealLinkedItems } from "../../../../../../notes/links/reveal-linked-items.js";
import { useNoteLinkItems } from "../../../../../../notes/links/use-note-link-items.js";
import { AccessLabel } from "../../../access-label/access-label.js";
import { BacklinksChip } from "../../../note-editor-pane/components/backlinks-chip/backlinks-chip.js";
import { NoteLinksSection } from "../../../note-editor-pane/components/note-links-section/note-links-section.js";
import {
  sharedNoteBodyContentStyle,
  sharedNoteBodyHeaderStyle,
  sharedNoteBodyTextStyle,
} from "./styles.js";
import type { SharedNoteBodyProps } from "./types.js";

export const SharedNoteBody = ({ note, sharerName }: SharedNoteBodyProps) => {
  const links = useNoteLinkItems(note.id, null, false);
  const isNarrow = useIsNarrow();
  const linkCount = links.status === "ready" ? links.items.length : 0;
  return (
    <article style={sharedNoteBodyContentStyle}>
      <header style={sharedNoteBodyHeaderStyle}>
        {sharerName === null ? null : (
          <Text variant="caption" textId="notes.shared.sharedBy" values={{ name: sharerName }} />
        )}
        <AccessLabel canEdit={note.access !== "view"} />
        <BacklinksChip count={linkCount} onActivate={revealLinkedItems} />
      </header>
      {note.title.length === 0 ? (
        <Text variant="heading" textId="notes.mobile.untitled" data-testid="note-title" />
      ) : (
        <Text variant="heading" value={note.title} data-testid="note-title" />
      )}
      <Text variant="body" value={note.content} style={sharedNoteBodyTextStyle} />
      <NoteLinksSection
        status={links.status}
        items={links.items}
        variant={isNarrow ? "compact" : "full"}
        retry={links.retry}
        removeTarget={null}
        familyId={null}
        cancelRemove={links.cancelRemove}
        onRemoved={links.reload}
        linkAction={null}
      />
    </article>
  );
};
