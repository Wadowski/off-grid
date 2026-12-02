// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ToastProps } from "../toast/types.js";

export type ToastRegionPlacement = "bottom-start" | "top";

export type ToastRegionEntry = Omit<ToastProps, "onDismiss" | "onExited"> & {
  readonly id: string;
};

export type ToastRegionProps = {
  readonly placement: ToastRegionPlacement;
  readonly toasts: readonly ToastRegionEntry[];
  readonly onDismiss: (id: string) => void;
  readonly onExited: (id: string) => void;
};
