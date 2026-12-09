// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { AccessLabel } from "../../../access-label/access-label.js";
import {
  sharedNoteBodyContentStyle,
  sharedNoteBodyHeaderStyle,
  sharedNoteBodyTextStyle,
} from "./styles.js";
import type { SharedNoteBodyProps } from "./types.js";

export const SharedNoteBody = ({ note, sharerName }: SharedNoteBodyProps) => (
  <article style={sharedNoteBodyContentStyle}>
    <header style={sharedNoteBodyHeaderStyle}>
      {sharerName === null ? null : (
        <Text variant="caption" textId="notes.shared.sharedBy" values={{ name: sharerName }} />
      )}
      <AccessLabel canEdit={note.access !== "view"} />
    </header>
    {note.title.length === 0 ? (
      <Text variant="heading" textId="notes.mobile.untitled" />
    ) : (
      <Text variant="heading" value={note.title} />
    )}
    <Text variant="body" value={note.content} style={sharedNoteBodyTextStyle} />
  </article>
);
