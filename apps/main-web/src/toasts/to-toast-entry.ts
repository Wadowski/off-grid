// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ToastRegionEntry } from "@offgrid/ui";
import { toToastDurationMs } from "./to-toast-duration-ms.js";
import type { ShowToastInput } from "./types.js";

export const toToastEntry = (id: string, input: ShowToastInput): ToastRegionEntry => ({
  ...input,
  id,
  durationMs: toToastDurationMs(input.tone, input.action !== undefined),
  open: true,
});
