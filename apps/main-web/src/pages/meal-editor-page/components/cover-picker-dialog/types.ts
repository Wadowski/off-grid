// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileEntry, FileListItem } from "../../../../files/types.js";

export type CoverPickerDialogProps = {
  readonly onPick: (fileId: FileEntry["id"]) => void;
  readonly onClose: () => void;
};

export type CoverPickerFolder = Pick<FileListItem, "id" | "name">;

export type CoverThumbnailProps = {
  readonly file: FileListItem;
  readonly selected: boolean;
  readonly onSelect: () => void;
};
