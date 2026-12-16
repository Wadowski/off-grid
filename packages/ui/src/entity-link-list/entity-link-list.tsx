// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { EntityLinkGroup } from "./components/entity-link-group/entity-link-group.js";
import { groupEntityLinks } from "./group-entity-links.js";
import { entityLinkListStyle } from "./styles.js";
import type { EntityLinkListProps } from "./types.js";

export const EntityLinkList = ({ items, variant, mode }: EntityLinkListProps) => {
  const groups = groupEntityLinks(items);
  if (groups.length === 0) {
    return null;
  }
  return (
    <div style={entityLinkListStyle} data-testid="entity-link-list">
      {groups.map((group) => (
        <EntityLinkGroup
          key={group.entityType}
          entityType={group.entityType}
          items={group.items}
          variant={variant}
          mode={mode}
        />
      ))}
    </div>
  );
};
