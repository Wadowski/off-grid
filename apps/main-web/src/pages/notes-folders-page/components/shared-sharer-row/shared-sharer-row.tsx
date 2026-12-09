// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Avatar, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { Link } from "react-router-dom";
import { toSharerInitials } from "../../../../notes/to-sharer-initials.js";
import { toSharedSharerPath } from "../../../../notes/to-shared-sharer-path.js";
import {
  sharedSharerCountStyle,
  sharedSharerRowStyle,
  sharedSharerTextStyle,
  sharedSharerTitlesStyle,
} from "./styles.js";
import type { SharedSharerRowProps } from "./types.js";

export const SharedSharerRow = ({ group }: SharedSharerRowProps) => (
  <Link
    to={toSharedSharerPath(group.sharedByUserId)}
    style={sharedSharerRowStyle}
    data-testid="shared-sharer-row"
  >
    <Avatar initials={toSharerInitials(group.sharedByDisplayName)} size="2.25rem" />
    <span style={sharedSharerTextStyle}>
      <Text variant="action" value={group.sharedByDisplayName} />
      <Text
        variant="caption"
        value={group.notes.map((note) => note.title).join(", ")}
        style={sharedSharerTitlesStyle}
      />
    </span>
    <Text variant="body" value={String(group.notes.length)} style={sharedSharerCountStyle} />
    <MaterialIcon name="chevron_right" size="18px" color={cssVar("color-outline")} />
  </Link>
);
