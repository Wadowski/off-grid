// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, IconTile, MaterialIcon } from "@offgrid/ui";
import { NoteMetaLine } from "../note-meta-line/note-meta-line.js";
import { noteTitleBlockStyle, noteTitleBlockTextStyle, noteTitleTileSize } from "./styles.js";
import type { NoteTitleBlockProps } from "./types.js";

export const NoteTitleBlock = ({
  title,
  isFamily,
  ownerLabel,
  updatedAt,
  pinned,
  sharedChip,
}: NoteTitleBlockProps) => (
  <div style={noteTitleBlockStyle}>
    <IconTile
      size={noteTitleTileSize}
      background={cssVar("color-accent-soft")}
      color={cssVar("color-accent")}
    >
      <MaterialIcon name={pinned ? "push_pin" : "description"} size="22px" color="currentColor" />
    </IconTile>
    <div style={noteTitleBlockTextStyle}>
      {title}
      <NoteMetaLine
        isFamily={isFamily}
        ownerLabel={ownerLabel}
        updatedAt={updatedAt}
        trailing={sharedChip}
      />
    </div>
  </div>
);
