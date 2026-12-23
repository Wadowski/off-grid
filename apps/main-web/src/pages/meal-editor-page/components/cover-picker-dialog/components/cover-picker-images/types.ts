// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileEntry, FileListItem } from "../../../../../../files/types.js";

export type CoverPickerImagesProps = {
  readonly images: readonly FileListItem[];
  readonly selected: FileEntry["id"] | undefined;
  readonly settled: boolean;
  readonly hasMore: boolean;
  readonly loadingMore: boolean;
  readonly onSelect: (fileId: FileEntry["id"]) => void;
  readonly onLoadMore: () => void;
};
