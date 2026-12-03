// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { IconTile } from "../../../icon-tile/icon-tile.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import {
  ENTITY_LINK_TILE_SIZE_BY_VARIANT,
  ENTITY_LINK_TONE_COLORS,
  ENTITY_LINK_TONE_ICONS,
} from "../../../constants.js";
import type { EntityLinkTileProps } from "../../types.js";

export const EntityLinkTile = ({ tone, variant }: EntityLinkTileProps) => {
  const size = ENTITY_LINK_TILE_SIZE_BY_VARIANT[variant];
  const colors = ENTITY_LINK_TONE_COLORS[tone];
  return (
    <span data-testid="entity-link-tile" style={{ display: "contents" }}>
      <IconTile size={size.tile} background={colors.background} color={colors.color}>
        <MaterialIcon name={ENTITY_LINK_TONE_ICONS[tone]} size={size.glyph} color={colors.color} />
      </IconTile>
    </span>
  );
};
