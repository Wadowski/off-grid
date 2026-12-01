// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileAccessEntry } from "../../../../files/types.js";
import type { AsyncStatus } from "../../../../async-resource/types.js";

export type FileAccessListProps = {
  readonly status: AsyncStatus;
  readonly entries: readonly FileAccessEntry[];
  readonly familyDriveName: string | null;
  readonly onRetry: () => Promise<void>;
};
