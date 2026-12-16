// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { IconTile } from "../../../icon-tile/icon-tile.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { emptyStateIconTileColors } from "./styles.js";
import type { EmptyStateIconProps } from "./types.js";

export const EmptyStateIcon = ({ name, tone, size, tileSize }: EmptyStateIconProps) => {
  const glyph = <MaterialIcon name={name} size={size} color="currentColor" />;

  return tone === "plain" ? (
    glyph
  ) : (
    <IconTile size={tileSize} {...emptyStateIconTileColors[tone]}>
      {glyph}
    </IconTile>
  );
};
