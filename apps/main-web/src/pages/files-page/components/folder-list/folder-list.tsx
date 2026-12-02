// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, FileRow, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toFileRowValues } from "../../../../files/to-file-row-values.js";
import { toEntryPath } from "../../../../files/to-entry-path.js";
import { useRouteMotionNavigate } from "../../../../route-transitions/use-route-motion-navigate.js";
import { FileActionsMenu } from "../file-actions-menu/file-actions-menu.js";
import { folderListItemsStyle, folderListRowStyle, folderListStyle } from "./styles.js";
import type { FolderListProps } from "./types.js";

export const FolderList = ({
  driveId,
  items,
  hasMore,
  isLoadingMore,
  onLoadMore,
  onRename,
  onDelete,
  onMove,
}: FolderListProps) => {
  const { t } = useTranslation();
  const navigateWithMotion = useRouteMotionNavigate();

  return (
    <div style={folderListStyle} data-testid="files-folder-list">
      <ul
        aria-label={t("files.list.label")}
        aria-busy={isLoadingMore}
        data-testid="files-list"
        style={folderListItemsStyle}
      >
        {items.map((item) => (
          <li key={item.id} style={folderListRowStyle}>
            <FileRow
              {...toFileRowValues(item)}
              onActivate={() => navigateWithMotion(toEntryPath(driveId, item), "slide-forward")}
              trailing={
                <FileActionsMenu
                  entry={item}
                  onOpen={() => navigateWithMotion(toEntryPath(driveId, item), "slide-forward")}
                  onRename={onRename}
                  onDelete={onDelete}
                  onMove={onMove}
                />
              }
            />
          </li>
        ))}
      </ul>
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
