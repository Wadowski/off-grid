// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { noteMetaLineStyle, noteMetaDotStyle } from "./styles.js";
import type { NoteMetaLineProps } from "./types.js";

export const NoteMetaLine = ({ isFamily, ownerLabel, trailing }: NoteMetaLineProps) => (
  <div style={noteMetaLineStyle} data-testid="note-meta-line">
    <MaterialIcon
      name={isFamily ? "family_restroom" : "person"}
      size="16px"
      color={cssVar("color-muted")}
    />
    {isFamily ? (
      ownerLabel === null ? (
        <Text variant="caption" textId="notes.editor.ownerFamily" />
      ) : (
        <Text variant="caption" value={ownerLabel} />
      )
    ) : (
      <Text variant="caption" textId="notes.editor.ownerPersonal" />
    )}
    <span aria-hidden="true" style={noteMetaDotStyle} />
    {trailing}
  </div>
);
