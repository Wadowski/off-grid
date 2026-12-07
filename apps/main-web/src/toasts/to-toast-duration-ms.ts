// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ToastTone } from "@offgrid/ui";
import { TOAST_EXTENDED_DURATION_MS, TOAST_PLAIN_DURATION_MS } from "./constants.js";

export const toToastDurationMs = (tone: ToastTone, hasAction: boolean): number =>
  tone === "error" || hasAction ? TOAST_EXTENDED_DURATION_MS : TOAST_PLAIN_DURATION_MS;
