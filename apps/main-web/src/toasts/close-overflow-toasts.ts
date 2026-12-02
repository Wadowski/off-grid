// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ToastRegionEntry } from "@offgrid/ui";
import { TOAST_STACK_LIMIT } from "./constants.js";

export const closeOverflowToasts = (
  toasts: readonly ToastRegionEntry[],
): readonly ToastRegionEntry[] => {
  const openToasts = toasts.filter((toast) => toast.open);
  const overflowCount = openToasts.length - TOAST_STACK_LIMIT;
  if (overflowCount <= 0) {
    return toasts;
  }
  const closingIds = new Set(openToasts.slice(0, overflowCount).map((toast) => toast.id));
  return toasts.map((toast) => (closingIds.has(toast.id) ? { ...toast, open: false } : toast));
};
