// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { IconTile, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { Link } from "react-router-dom";
import {
  folderRowCountStyle,
  folderRowLabelStyle,
  folderRowStyle,
  folderRowTileSize,
} from "./styles.js";
import type { FolderRowProps } from "./types.js";

export const FolderRow = ({ to, icon, label, count, testId }: FolderRowProps) => (
  <Link to={to} style={folderRowStyle} data-testid={testId}>
    <IconTile
      size={folderRowTileSize}
      background={cssVar("color-accent-soft")}
      color={cssVar("color-accent")}
    >
      <MaterialIcon name={icon} size="20px" color="currentColor" />
    </IconTile>
    <span style={folderRowLabelStyle}>{label}</span>
    {count === undefined ? null : (
      <Text variant="body" value={String(count)} style={folderRowCountStyle} />
    )}
    <MaterialIcon name="chevron_right" size="18px" color={cssVar("color-outline")} />
  </Link>
);
