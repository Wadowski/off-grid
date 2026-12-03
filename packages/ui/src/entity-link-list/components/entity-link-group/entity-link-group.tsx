// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useId } from "react";
import { ENTITY_LINK_GROUP_TEXT_IDS } from "../../../constants.js";
import { EntityLinkRow } from "../../../entity-link-row/entity-link-row.js";
import { Text } from "../../../text/text.js";
import type { EntityLinkGroupProps } from "../../types.js";
import {
  entityLinkGroupHeadingStyle,
  entityLinkGroupItemStyle,
  entityLinkGroupRowsStyle,
  entityLinkGroupStyle,
} from "./styles.js";

export const EntityLinkGroup = ({ entityType, items, variant }: EntityLinkGroupProps) => {
  const headingId = useId();
  return (
    <div style={entityLinkGroupStyle}>
      <div style={entityLinkGroupHeadingStyle}>
        <Text
          variant="label"
          id={headingId}
          textId={ENTITY_LINK_GROUP_TEXT_IDS[entityType]}
          values={{ count: items.length }}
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
              variant={variant}
            />
          </li>
        ))}
      </ul>
    </div>
  );
};
