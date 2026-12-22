// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../css-var.js";
import { IconTile } from "../../icon-tile/icon-tile.js";
import { MaterialIcon } from "../../material-icon/material-icon.js";
import { Text } from "../../text/text.js";
import {
  folderRowCountStyle,
  folderRowLabelStyle,
  folderRowStyle,
  folderRowTileSize,
} from "./styles.js";
import type { FolderRowProps } from "./types.js";

export const FolderRow = ({ to, icon, label, count, testId, renderLink }: FolderRowProps) =>
  renderLink(to, {
    style: folderRowStyle,
    "data-testid": testId,
    children: (
      <>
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
      </>
    ),
  });
