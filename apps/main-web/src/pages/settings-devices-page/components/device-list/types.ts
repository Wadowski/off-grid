// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DeviceSession } from "../../types.js";

export type DeviceListProps = {
  readonly sessions: readonly DeviceSession[];
  readonly onEndSession: (sessionId: string) => void;
};
