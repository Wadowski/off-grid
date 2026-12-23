// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Tag, Text } from "@offgrid/ui";
import { listDetailHeaderActionStyle, listDetailHeaderStyle } from "./styles.js";
import type { ListDetailHeaderProps } from "./types.js";

export const ListDetailHeader = ({ title, listType, action }: ListDetailHeaderProps) => (
  <header data-testid="list-detail-header" style={listDetailHeaderStyle}>
    {title.length === 0 ? (
      <Text variant="heading" textId="lists.list.untitled" />
    ) : (
      <Text variant="heading" value={title} />
    )}
    <Tag tone={listType === "shopping" ? "accent" : "neutral"}>
      <Text
        variant="caption"
        textId={listType === "shopping" ? "lists.rail.shopping" : "lists.rail.general"}
      />
    </Tag>
    {action === undefined ? null : <div style={listDetailHeaderActionStyle}>{action}</div>}
  </header>
);
