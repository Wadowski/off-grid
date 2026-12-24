// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { toListTabTextIds } from "../../../../../../lists/items/to-list-tab-text-ids.js";
import { ListItemGroupHeading } from "../list-item-group-heading/list-item-group-heading.js";
import { ListItemRow } from "../list-item-row/list-item-row.js";
import { listItemRowsSectionStyle, listItemRowsStyle } from "./styles.js";
import type { ListItemRowsProps } from "./types.js";

export const ListItemRows = ({
  listType,
  groups,
  readOnly,
  assignees,
  handlers,
}: ListItemRowsProps) => {
  const { t } = useTranslation();
  const textIds = toListTabTextIds(listType);
  return (
    <section data-testid="list-item-rows" style={listItemRowsSectionStyle}>
      <ListItemGroupHeading label={t(textIds.open)} count={groups.open.length} />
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
        <section data-testid="list-item-done-group">
          <ListItemGroupHeading label={t(textIds.done)} count={groups.done.length} />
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
};
