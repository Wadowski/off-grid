// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useId } from "react";
import {
  ENTITY_LINK_GROUP_COLORS,
  ENTITY_LINK_GROUP_ICONS,
  ENTITY_LINK_GROUP_TEXT_IDS,
} from "../../../constants.js";
import { EntityLinkRow } from "../../../entity-link-row/entity-link-row.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import type { EntityLinkGroupProps } from "../../types.js";
import {
  entityLinkGroupHeadingStyle,
  entityLinkGroupItemStyle,
  entityLinkGroupLabelStyle,
  entityLinkGroupRowsStyle,
  entityLinkGroupStyle,
} from "./styles.js";

export const EntityLinkGroup = ({ entityType, items, variant, mode }: EntityLinkGroupProps) => {
  const headingId = useId();
  return (
    <div style={entityLinkGroupStyle}>
      <div style={entityLinkGroupHeadingStyle}>
        <MaterialIcon
          name={ENTITY_LINK_GROUP_ICONS[entityType]}
          size="0.8125rem"
          color={ENTITY_LINK_GROUP_COLORS[entityType]}
        />
        <Text
          variant="caption"
          id={headingId}
          textId={ENTITY_LINK_GROUP_TEXT_IDS[entityType]}
          values={{ count: items.length }}
          style={entityLinkGroupLabelStyle}
        />
        <Text
          variant="caption"
          value={String(items.length)}
          data-testid="entity-link-group-count"
        />
      </div>
      <ul style={entityLinkGroupRowsStyle} aria-labelledby={headingId}>
        {items.map((item) => (
          <li key={item.id} style={entityLinkGroupItemStyle}>
            <EntityLinkRow
              entityType={item.entityType}
              isFolder={item.isFolder}
              title={item.title}
              subtitle={item.subtitle}
              onActivate={item.onActivate}
              onRemove={item.onRemove}
              variant={variant}
              mode={mode}
            />
          </li>
        ))}
      </ul>
    </div>
  );
};
