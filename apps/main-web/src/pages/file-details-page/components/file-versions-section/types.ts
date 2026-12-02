// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type {
  FileVersionCompletion,
  FileVersionRow,
  FilesErrorTextId,
} from "../../../../files/types.js";
import type { AsyncStatus } from "../../../../async-resource/types.js";

export type VersionsSectionVariant = "panel" | "screen";

export type FileVersionsSectionProps = {
  readonly variant: VersionsSectionVariant;
  readonly rows: readonly FileVersionRow[];
  readonly status: AsyncStatus;
  readonly pendingVersionId: FileVersionRow["id"] | null;
  readonly errorTextId: FilesErrorTextId | null;
  readonly completed: FileVersionCompletion | null;
  readonly onRetry: () => Promise<void>;
  readonly onRestore: (row: FileVersionRow) => void;
  readonly onDownload: (row: FileVersionRow) => void;
  readonly onDelete: (row: FileVersionRow) => void;
};
