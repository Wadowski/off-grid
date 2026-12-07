// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ExitingItem } from "@offgrid/ui";
import type { Drive, FileListItem } from "../../../../files/types.js";
import type { EntryActionRequest, MoveRequest } from "../../components/file-actions-menu/types.js";

export type FileListProps = {
  readonly driveId: Drive["id"];
  readonly items: readonly ExitingItem<FileListItem>[];
  readonly onItemExited: (id: FileListItem["id"]) => void;
  readonly hasMore: boolean;
  readonly isLoadingMore: boolean;
  readonly selectedId: FileListItem["id"] | null;
  readonly onSelect: (id: FileListItem["id"]) => void;
  readonly onLoadMore: () => Promise<void>;
  readonly onRename: EntryActionRequest;
  readonly onDelete: EntryActionRequest;
  readonly onMove: MoveRequest;
};
