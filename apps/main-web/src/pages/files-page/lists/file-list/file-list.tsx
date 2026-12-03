// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import {
  Button,
  FileTable,
  FileTableRow,
  Text,
  useEnteringIds,
  useExitingItems,
} from "@offgrid/ui";
import type { ExitingItem } from "@offgrid/ui";
import { toFileRowValues } from "../../../../files/to-file-row-values.js";
import { toFolderPath } from "../../../../files/to-folder-path.js";
import type { FileListItem } from "../../../../files/types.js";
import { useRouteMotionNavigate } from "../../../../route-transitions/use-route-motion-navigate.js";
import { FileActionsMenu } from "../../components/file-actions-menu/file-actions-menu.js";
import { fileListStyle, fileListTableStyle } from "./styles.js";
import type { FileListProps } from "./types.js";

export const FileList = ({
  driveId,
  items,
  hasMore,
  isLoadingMore,
  selectedId,
  onSelect,
  onLoadMore,
  onRename,
  onDelete,
  onMove,
}: FileListProps) => {
  const navigateWithMotion = useRouteMotionNavigate();
  const { rows, removeExited } = useExitingItems(items);
  const { enteringIds, markEntered } = useEnteringIds(items.map((item) => item.id));
  const entryOf = (row: ExitingItem<FileListItem>): FileListItem =>
    items.find((entry) => entry.id === row.id) ?? row;
  const activate = (item: FileListItem) => {
    if (item.isFolder) {
      navigateWithMotion(toFolderPath(driveId, item.id), "slide-forward");
      return;
    }
    onSelect(item.id);
  };

  return (
    <div style={fileListStyle} data-testid="files-file-list">
      <div style={fileListTableStyle}>
        <FileTable isBusy={isLoadingMore}>
          {rows.map((row) => {
            const item = entryOf(row);
            return (
              <FileTableRow
                key={row.id}
                {...toFileRowValues(item)}
                selected={item.id === selectedId}
                onActivate={() => activate(item)}
                motion={{
                  isEntering: enteringIds.has(row.id),
                  isExiting: row.exiting,
                  onEntered: () => markEntered(row.id),
                  onExited: () => removeExited(row.id),
                }}
                actions={
                  <FileActionsMenu
                    entry={item}
                    onOpen={() => activate(item)}
                    onRename={onRename}
                    onDelete={onDelete}
                    onMove={onMove}
                  />
                }
              />
            );
          })}
        </FileTable>
      </div>
      {hasMore ? (
        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={isLoadingMore}
          onClick={() => void onLoadMore()}
          data-testid="files-load-more"
        >
          <Text variant="action" textId="files.folder.loadMore" />
        </Button>
      ) : null}
    </div>
  );
};
