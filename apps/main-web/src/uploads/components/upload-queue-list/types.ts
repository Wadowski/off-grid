// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ExitingUploadItem, UploadItem } from "../../types.js";

export type UploadQueueListProps = {
  readonly items: readonly ExitingUploadItem[];
  readonly testIdPrefix: string;
  readonly isIdle: boolean;
  readonly onClearFinished: () => void;
  readonly canRetry: (item: UploadItem) => boolean;
  readonly onRetry: (id: UploadItem["id"]) => void;
  readonly onDismiss: (id: UploadItem["id"]) => void;
  readonly onExited: (id: UploadItem["id"]) => void;
};
