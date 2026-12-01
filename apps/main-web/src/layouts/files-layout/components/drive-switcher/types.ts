// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive, FilesErrorTextId } from "../../../../files/types.js";
import type { AsyncStatus } from "../../../../async-resource/types.js";

export type DriveSwitcherProps = {
  readonly drives: readonly Drive[];
  readonly status: AsyncStatus;
  readonly errorTextId: FilesErrorTextId | null;
  readonly activeDriveId: Drive["id"] | null;
  readonly trashActive?: boolean;
  readonly onRetry: () => void;
};
