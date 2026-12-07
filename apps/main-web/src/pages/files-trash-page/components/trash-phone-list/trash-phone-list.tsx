// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FileRow, ListItem, useEnteringIds, useExitingItems, type ExitingItem } from "@offgrid/ui";
import { toTrashRowValues } from "../../../../files/to-trash-row-values.js";
import type { FileListItem } from "../../../../files/types.js";
import { trashRowActionsStyle } from "../../styles.js";
import { PurgeButton } from "../purge-button/purge-button.js";
import { RestoreButton } from "../restore-button/restore-button.js";
import { trashPhoneListStyle } from "./styles.js";
import type { TrashPhoneListProps } from "./types.js";

export const TrashPhoneList = ({ items, busy, onRestore, onPurge }: TrashPhoneListProps) => {
  const { rows, removeExited } = useExitingItems(items);
  const { enteringIds, markEntered } = useEnteringIds(items.map((item) => item.id));
  const entryOf = (row: ExitingItem<FileListItem>): FileListItem =>
    items.find((entry) => entry.id === row.id) ?? row;

  return (
    <div data-testid="trash-list">
      <ul style={trashPhoneListStyle}>
        {rows.map((row) => {
          const item = entryOf(row);
          return (
            <ListItem
              key={row.id}
              isEntering={enteringIds.has(row.id)}
              isExiting={row.exiting}
              onEntered={() => markEntered(row.id)}
              onExited={() => removeExited(row.id)}
            >
              <FileRow
                {...toTrashRowValues(item)}
                trailing={
                  <div style={trashRowActionsStyle}>
                    <RestoreButton
                      name={item.name}
                      entryId={item.id}
                      disabled={busy}
                      compact
                      onRestore={() => onRestore(item)}
                    />
                    <PurgeButton
                      name={item.name}
                      disabled={busy}
                      compact
                      onPurge={() => onPurge(item)}
                    />
                  </div>
                }
              />
            </ListItem>
          );
        })}
      </ul>
    </div>
  );
};
