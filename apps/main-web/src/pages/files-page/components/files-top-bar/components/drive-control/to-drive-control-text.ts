// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DriveControlText } from "./types.js";
import type { AsyncStatus } from "../../../../../../async-resource/types.js";

export const toDriveControlText = (
  status: AsyncStatus,
  activeDriveName: string | null,
): DriveControlText => {
  if (status === "loading") {
    return { kind: "text", textId: "files.topBar.driveLoading" };
  }
  if (activeDriveName === null) {
    return { kind: "text", textId: "files.topBar.driveUnknown" };
  }
  return { kind: "name", name: activeDriveName };
};
