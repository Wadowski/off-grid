// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FileActivityEntry } from "../../../../files/types.js";
import type { AsyncStatus } from "../../../../async-resource/types.js";

export type FileActivityListProps = {
  readonly status: AsyncStatus;
  readonly entries: readonly FileActivityEntry[];
  readonly onRetry: () => Promise<void>;
};
