// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { ListItemRow } from "../list-item-row/list-item-row.js";
import { listItemDoneHeadingStyle, listItemRowsSectionStyle, listItemRowsStyle } from "./styles.js";
import type { ListItemRowsProps } from "./types.js";

export const ListItemRows = ({ groups, readOnly, assignees, handlers }: ListItemRowsProps) => (
  <section data-testid="list-item-rows" style={listItemRowsSectionStyle}>
    <ul role="list" data-testid="list-item-open-rows" style={listItemRowsStyle}>
      {groups.open.map((item) => (
        <ListItemRow
          key={item.id}
          item={item}
          readOnly={readOnly}
          assignees={assignees}
          handlers={handlers}
        />
      ))}
    </ul>
    {groups.done.length === 0 ? null : (
      <section aria-labelledby="list-item-done-heading" data-testid="list-item-done-group">
        <div style={listItemDoneHeadingStyle}>
          <Text variant="label" textId="lists.items.doneGroup" />
          <Text
            variant="caption"
            textId="lists.items.doneCount"
            values={{ count: groups.done.length }}
          />
        </div>
        <ul role="list" style={listItemRowsStyle}>
          {groups.done.map((item) => (
            <ListItemRow
              key={item.id}
              item={item}
              readOnly={readOnly}
              assignees={assignees}
              handlers={handlers}
            />
          ))}
        </ul>
      </section>
    )}
  </section>
);
