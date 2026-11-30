// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileListItem } from "../../files/types.js";
import type { DriveSwitcherProps } from "./components/drive-switcher/types.js";

export type DropTarget = {
  readonly folderName: string | null;
  readonly onFilesDropped: (files: readonly File[]) => void;
};

export type FilesOutletContext = DriveSwitcherProps & {
  readonly selectedFileId: FileListItem["id"] | null;
  readonly filesChangedCount: number;
  readonly onSelectFile: (fileId: FileListItem["id"]) => void;
  readonly onClearSelection: () => void;
  readonly onFilesChanged: () => void;
  readonly onDropTargetChange: (target: DropTarget | null) => void;
};

export type FileSelection = {
  readonly pathname: string;
  readonly fileId: FileListItem["id"];
};
