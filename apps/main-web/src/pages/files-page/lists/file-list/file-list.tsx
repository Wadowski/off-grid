// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, FileTable, FileTableRow, Text, useEnteringIds } from "@offgrid/ui";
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
  onItemExited,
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
  const { enteringIds, markEntered } = useEnteringIds(items.map((item) => item.id));
  const activate = (item: ExitingItem<FileListItem>) => {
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
          {items.map((item) => {
            return (
              <FileTableRow
                key={item.id}
                {...toFileRowValues(item)}
                selected={item.id === selectedId}
                onActivate={() => activate(item)}
                motion={{
                  isEntering: enteringIds.has(item.id),
                  isExiting: item.exiting,
                  onEntered: () => markEntered(item.id),
                  onExited: () => onItemExited(item.id),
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
