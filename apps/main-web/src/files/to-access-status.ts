// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Drive } from "./types.js";
import type { AsyncStatus } from "../async-resource/types.js";

export const toAccessStatus = (
  drive: Drive | null,
  drivesStatus: AsyncStatus,
  membersStatus: AsyncStatus,
): AsyncStatus => {
  if (drive !== null) {
    return membersStatus;
  }
  return drivesStatus === "ready" ? "failed" : drivesStatus;
};
