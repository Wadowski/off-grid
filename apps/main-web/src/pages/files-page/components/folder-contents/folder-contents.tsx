// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useLayoutEffect, useRef, useState } from "react";
import { findFocusTargetPastItem } from "@offgrid/ui";
import { useMinimumSkeletonTime } from "../../../../async-resource/use-minimum-skeleton-time.js";
import { MoveDialog } from "../../../../files/components/move-dialog/move-dialog.js";
import { useUndoTrash } from "../../../../files/use-undo-trash.js";
import type { FileEntry, FileListItem, MoveNotice } from "../../../../files/types.js";
import { FileGrid } from "../../lists/file-grid/file-grid.js";
import { FileList } from "../../lists/file-list/file-list.js";
import { FolderLoadFailed } from "../../../../errors/folder-load-failed/folder-load-failed.js";
import { TrashConfirmation } from "../file-actions-menu/trash-confirmation.js";
import { RenameEntryDialog } from "../rename-entry-dialog/rename-entry-dialog.js";
import { FolderEmpty } from "../folder-empty/folder-empty.js";
import { FolderList } from "../folder-list/folder-list.js";
import { FolderLoading } from "../folder-loading/folder-loading.js";
import { MoveResultNotice } from "../move-result-notice/move-result-notice.js";
import { toFolderLoadingLayout } from "../../to-folder-loading-layout.js";
import { folderContentsListStyle, folderContentsStyle } from "./styles.js";
import type {
  FolderContentsProps,
  PendingEntryAction,
  PendingRename,
  PendingTrash,
} from "./types.js";

export const FolderContents = ({
  drives,
  driveId,
  folderId,
  contents,
  phone,
  view,
  selectedId,
  onSelect,
  onEntryLeft,
  onEntryTrashed,
  onEntryRenamed,
}: FolderContentsProps) => {
  const showTrashed = useUndoTrash(() => void contents.refreshQuietly());
  const [pendingTrash, setPendingTrash] = useState<PendingTrash | null>(null);
  const [pendingRename, setPendingRename] = useState<PendingRename | null>(null);
  const [pendingMove, setPendingMove] = useState<PendingEntryAction | null>(null);
  const [moveNotice, setMoveNotice] = useState<MoveNotice | null>(null);
  const focusAfterTrash = useRef<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const opener = focusAfterTrash.current;
    if (pendingTrash !== null || opener === null) {
      return;
    }
    focusAfterTrash.current = null;
    const row = opener.closest<HTMLElement>("[data-state]");
    if (row !== null) {
      findFocusTargetPastItem(row)?.focus();
    }
  }, [pendingTrash]);
  const shownContentsStatus = useMinimumSkeletonTime(contents.status);
  if (shownContentsStatus === "loading") {
    return <FolderLoading layout={toFolderLoadingLayout(phone, view)} />;
  }
  const cancelTrash = () => {
    const returnFocusTo = pendingTrash?.returnFocusTo ?? null;
    setPendingTrash(null);
    returnFocusTo?.focus();
  };
  const closeRename = () => {
    const returnFocusTo = pendingRename?.returnFocusTo ?? null;
    setPendingRename(null);
    returnFocusTo?.focus();
  };
  const renamed = (entry: FileEntry) => {
    contents.replaceItem(entry);
    onEntryRenamed(entry);
  };
  const trashed = (entry: FileListItem) => {
    focusAfterTrash.current = pendingTrash?.returnFocusTo ?? null;
    setPendingTrash(null);
    contents.removeItem(entry.id);
    showTrashed(entry);
    onEntryTrashed(entry.id);
  };
  const closeMove = () => setPendingMove(null);
  const moved = (notice: MoveNotice) => {
    if (pendingMove === null) {
      return;
    }
    const movedId = pendingMove.entry.id;
    setPendingMove(null);
    contents.removeItem(movedId);
    setMoveNotice(notice);
    onEntryLeft(movedId);
    void contents.refreshQuietly();
  };
  const listProps = {
    driveId,
    items: contents.items,
    hasMore: contents.hasMore,
    isLoadingMore: contents.isLoadingMore,
    onLoadMore: contents.loadMore,
    selectedId,
    onSelect,
    onRename: (entry: FileListItem, returnFocusTo: HTMLElement | null) =>
      setPendingRename({ entry, returnFocusTo }),
    onDelete: (entry: FileListItem, returnFocusTo: HTMLElement | null) =>
      setPendingTrash({ entry, returnFocusTo }),
    onMove: (entry: FileListItem, returnFocusTo: HTMLElement | null) =>
      setPendingMove({ entry, returnFocusTo }),
  };
  return (
    <div style={folderContentsStyle} data-testid="files-folder-contents">
      <MoveResultNotice notice={moveNotice} onDismiss={() => setMoveNotice(null)} />
      {contents.items.length > 0 ? (
        <div style={folderContentsListStyle}>
          {phone ? (
            <FolderList {...listProps} />
          ) : view === "grid" ? (
            <FileGrid {...listProps} />
          ) : (
            <FileList {...listProps} />
          )}
        </div>
      ) : null}
      {pendingRename === null ? null : (
        <RenameEntryDialog
          key={pendingRename.entry.id}
          entry={pendingRename.entry}
          onRenamed={renamed}
          onClose={closeRename}
        />
      )}
      {pendingTrash === null ? null : (
        <TrashConfirmation entry={pendingTrash.entry} onCancel={cancelTrash} onTrashed={trashed} />
      )}
      {pendingMove === null ? null : (
        <MoveDialog
          drives={drives}
          source={{
            entryId: pendingMove.entry.id,
            entryName: pendingMove.entry.name,
            driveId,
            parentId: folderId,
          }}
          narrow={phone}
          returnFocusTo={pendingMove.returnFocusTo}
          onClose={closeMove}
          onMoved={moved}
        />
      )}
      {contents.items.length === 0 && contents.status === "ready" ? <FolderEmpty /> : null}
      {contents.status === "failed" ? (
        <FolderLoadFailed
          errorTextId={contents.errorTextId ?? "files.errors.failed"}
          onRetry={() => void contents.refresh()}
        />
      ) : null}
    </div>
  );
};
