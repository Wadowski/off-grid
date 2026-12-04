// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text, type ExitingItem } from "@offgrid/ui";
import { splitFoldersAndFiles } from "../../../../files/split-folders-and-files.js";
import { toFolderPath } from "../../../../files/to-folder-path.js";
import type { FileListItem } from "../../../../files/types.js";
import { useRouteMotionNavigate } from "../../../../route-transitions/use-route-motion-navigate.js";
import { FileGridGroup } from "./components/file-grid-group/file-grid-group.js";
import { fileGridStyle } from "./styles.js";
import type { FileGridProps } from "./types.js";

export const FileGrid = ({
  driveId,
  items,
  onItemExited,
  hasMore,
  isLoadingMore,
  onLoadMore,
  selectedId,
  onSelect,
  onRename,
  onDelete,
  onMove,
}: FileGridProps) => {
  const navigateWithMotion = useRouteMotionNavigate();
  const { folders, files } = splitFoldersAndFiles(items);

  const activate = (item: ExitingItem<FileListItem>) => {
    if (item.isFolder) {
      navigateWithMotion(toFolderPath(driveId, item.id), "slide-forward");
      return;
    }
    onSelect(item.id);
  };

  return (
    <>
      <div style={fileGridStyle} aria-busy={isLoadingMore} data-testid="files-file-grid">
        {folders.length > 0 ? (
          <FileGridGroup
            labelTextId="files.grid.folders"
            testId="files-file-grid-folders"
            items={folders}
            onItemExited={onItemExited}
            selectedId={selectedId}
            onActivate={activate}
            onRename={onRename}
            onDelete={onDelete}
            onMove={onMove}
          />
        ) : null}
        {files.length > 0 ? (
          <FileGridGroup
            labelTextId="files.grid.files"
            testId="files-file-grid-files"
            items={files}
            onItemExited={onItemExited}
            selectedId={selectedId}
            onActivate={activate}
            onRename={onRename}
            onDelete={onDelete}
            onMove={onMove}
          />
        ) : null}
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
    </>
  );
};
