// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ExitingUploadItem, UploadItem } from "../../types.js";

export type UploadQueueRowProps = {
  readonly item: ExitingUploadItem;
  readonly testIdPrefix: string;
  readonly canRetry: boolean;
  readonly onRetry: (id: UploadItem["id"]) => void;
  readonly onDismiss: (id: UploadItem["id"]) => void;
  readonly onExited: (id: UploadItem["id"]) => void;
};
