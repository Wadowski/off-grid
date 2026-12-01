// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { FilesErrorTextId } from "../../../../../../files/types.js";
import type { AsyncStatus } from "../../../../../../async-resource/types.js";

export type VersionsStatusProps = {
  readonly status: AsyncStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly onRetry: () => Promise<void>;
};
