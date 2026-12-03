// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { cssVar } from "../css-var.js";
import { ENTITY_LINK_TILE_SIZE_BY_VARIANT, ENTITY_LINK_TYPE_TEXT_IDS } from "../constants.js";
import { activatableProps } from "../files/activatable-props.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import { EntityLinkTile } from "./components/entity-link-tile/entity-link-tile.js";
import {
  entityLinkRowStyle,
  entityLinkTextStyle,
  entityLinkTitleStyle,
  entityLinkTrailingStyle,
} from "./styles.js";
import type { EntityLinkRowProps } from "./types.js";
import { toEntityLinkTone } from "./to-entity-link-tone.js";

export const EntityLinkRow = ({
  entityType,
  isFolder,
  title,
  subtitle,
  onActivate,
  variant,
}: EntityLinkRowProps) => {
  const { t } = useTranslation();
  const tone = toEntityLinkTone(entityType, isFolder);
  const rowLabel = t("entityLinks.rowLabel", { title, type: t(ENTITY_LINK_TYPE_TEXT_IDS[tone]) });
  const trailingIcon = variant === "full" ? "arrow_forward" : "chevron_right";

  return (
    <div
      style={entityLinkRowStyle(variant)}
      data-testid="entity-link-row"
      data-tone={tone}
      aria-label={onActivate === undefined ? undefined : rowLabel}
      {...activatableProps(onActivate)}
    >
      <EntityLinkTile tone={tone} variant={variant} />
      <span style={entityLinkTextStyle}>
        <Text
          variant="body"
          value={title}
          title={title}
          style={entityLinkTitleStyle}
          data-testid="entity-link-title"
        />
        {subtitle === undefined ? null : (
          <Text
            variant="caption"
            value={subtitle}
            style={entityLinkTitleStyle}
            data-testid="entity-link-subtitle"
          />
        )}
      </span>
      <span style={entityLinkTrailingStyle}>
        <MaterialIcon
          name={trailingIcon}
          size={ENTITY_LINK_TILE_SIZE_BY_VARIANT[variant].glyph}
          color={cssVar("color-muted")}
        />
      </span>
    </div>
  );
};
