// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FileTable, FileTableRow, useEnteringIds, useExitingItems } from "@offgrid/ui";
import type { ExitingItem } from "@offgrid/ui";
import { toTrashRowValues } from "../../../../files/to-trash-row-values.js";
import type { FileListItem } from "../../../../files/types.js";
import { trashRowActionsStyle } from "../../styles.js";
import { PurgeButton } from "../purge-button/purge-button.js";
import { RestoreButton } from "../restore-button/restore-button.js";
import type { TrashTableProps } from "./types.js";

export const TrashTable = ({ items, busy, onRestore, onPurge }: TrashTableProps) => {
  const { rows, removeExited } = useExitingItems(items);
  const { enteringIds, markEntered } = useEnteringIds(items.map((item) => item.id));
  const entryOf = (row: ExitingItem<FileListItem>): FileListItem =>
    items.find((entry) => entry.id === row.id) ?? row;

  return (
    <div data-testid="trash-list">
      <FileTable isBusy={false} variant="trash">
        {rows.map((row) => {
          const item = entryOf(row);
          return (
            <FileTableRow
              key={row.id}
              variant="trash"
              {...toTrashRowValues(item)}
              motion={{
                isEntering: enteringIds.has(row.id),
                isExiting: row.exiting,
                onEntered: () => markEntered(row.id),
                onExited: () => removeExited(row.id),
              }}
              actions={
                <div style={trashRowActionsStyle}>
                  <RestoreButton
                    name={item.name}
                    entryId={item.id}
                    disabled={busy}
                    compact={false}
                    onRestore={() => onRestore(item)}
                  />
                  <PurgeButton
                    name={item.name}
                    disabled={busy}
                    compact={false}
                    onPurge={() => onPurge(item)}
                  />
                </div>
              }
            />
          );
        })}
      </FileTable>
    </div>
  );
};
