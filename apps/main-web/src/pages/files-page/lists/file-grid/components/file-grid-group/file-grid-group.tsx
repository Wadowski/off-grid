// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FileCard, ListItem, useEnteringIds, useExitingItems, type ExitingItem } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toFileRowValues } from "../../../../../../files/to-file-row-values.js";
import type { FileListItem } from "../../../../../../files/types.js";
import { FileActionsMenu } from "../../../../components/file-actions-menu/file-actions-menu.js";
import { fileGridGroupItemStyle, fileGridGroupStyle } from "./styles.js";
import type { FileGridGroupProps } from "./types.js";

export const FileGridGroup = ({
  labelTextId,
  testId,
  items,
  selectedId,
  onActivate,
  onRename,
  onDelete,
  onMove,
}: FileGridGroupProps) => {
  const { t } = useTranslation();
  const { rows, removeExited } = useExitingItems(items);
  const { enteringIds, markEntered } = useEnteringIds(items.map((item) => item.id));
  const entryOf = (row: ExitingItem<FileListItem>): FileListItem =>
    items.find((entry) => entry.id === row.id) ?? row;

  return (
    <div role="list" aria-label={t(labelTextId)} style={fileGridGroupStyle} data-testid={testId}>
      {rows.map((row) => {
        const item = entryOf(row);
        return (
          <ListItem
            key={row.id}
            style={fileGridGroupItemStyle}
            isEntering={enteringIds.has(row.id)}
            isExiting={row.exiting}
            onEntered={() => markEntered(row.id)}
            onExited={() => removeExited(row.id)}
          >
            <FileCard
              {...toFileRowValues(item)}
              selected={item.id === selectedId}
              onActivate={() => onActivate(item)}
              trailing={
                <FileActionsMenu
                  entry={item}
                  onOpen={() => onActivate(item)}
                  onRename={onRename}
                  onDelete={onDelete}
                  onMove={onMove}
                />
              }
            />
          </ListItem>
        );
      })}
    </div>
  );
};
