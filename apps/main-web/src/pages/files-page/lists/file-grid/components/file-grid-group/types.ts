// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ExitingItem } from "@offgrid/ui";
import type { FileListItem } from "../../../../../../files/types.js";
import type {
  EntryActionRequest,
  MoveRequest,
} from "../../../../components/file-actions-menu/types.js";

export type FileGridGroupProps = {
  readonly labelTextId: ParseKeys;
  readonly testId: string;
  readonly items: readonly ExitingItem<FileListItem>[];
  readonly onItemExited: (id: FileListItem["id"]) => void;
  readonly selectedId: string | null;
  readonly onActivate: (item: ExitingItem<FileListItem>) => void;
  readonly onRename: EntryActionRequest;
  readonly onDelete: EntryActionRequest;
  readonly onMove: MoveRequest;
};
