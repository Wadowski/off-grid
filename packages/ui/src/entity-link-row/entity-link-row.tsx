// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { cssVar } from "../css-var.js";
import {
  ENTITY_LINK_TRAILING_ICON,
  ENTITY_LINK_TRAILING_ICON_SIZE,
  ENTITY_LINK_TYPE_TEXT_IDS,
} from "../constants.js";
import { activatableProps } from "../files/activatable-props.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import { EntityLinkRowMenu } from "./components/entity-link-row-menu/entity-link-row-menu.js";
import { EntityLinkTile } from "./components/entity-link-tile/entity-link-tile.js";
import {
  entityLinkMainStyle,
  entityLinkRowStyle,
  entityLinkSubtitleStyle,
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
  onRemove,
  variant,
  mode,
}: EntityLinkRowProps) => {
  const { t } = useTranslation();
  const tone = toEntityLinkTone(entityType, isFolder);
  const isActivatable = onActivate !== undefined;
  const showsRemoveMenu = mode === "edit" && onRemove !== undefined;
  const rowLabel = t("entityLinks.rowLabel", { title, type: t(ENTITY_LINK_TYPE_TEXT_IDS[tone]) });

  return (
    <div
      style={entityLinkRowStyle(variant, tone)}
      data-testid="entity-link-row"
      data-tone={tone}
      className="og-entity-link-row"
    >
      <div
        style={entityLinkMainStyle(isActivatable)}
        data-testid="entity-link-main"
        aria-label={isActivatable ? rowLabel : undefined}
        {...activatableProps(onActivate)}
      >
        <EntityLinkTile tone={tone} variant={variant} />
        <span style={entityLinkTextStyle}>
          <Text
            variant="label"
            value={title}
            title={title}
            style={entityLinkTitleStyle}
            className="og-entity-link-title"
            data-testid="entity-link-title"
          />
          {subtitle === undefined ? null : (
            <Text
              variant="caption"
              value={subtitle}
              style={entityLinkSubtitleStyle}
              data-testid="entity-link-subtitle"
            />
          )}
        </span>
        <span style={entityLinkTrailingStyle} className="og-entity-link-arrow">
          <MaterialIcon
            name={ENTITY_LINK_TRAILING_ICON}
            size={ENTITY_LINK_TRAILING_ICON_SIZE}
            color={cssVar("color-muted")}
          />
        </span>
      </div>
      {showsRemoveMenu ? <EntityLinkRowMenu title={title} onRemove={onRemove} /> : null}
    </div>
  );
};
