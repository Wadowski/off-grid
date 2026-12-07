// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { ToastAction, ToastRegionEntry, ToastRegionPlacement, ToastTone } from "@offgrid/ui";

export type ShowToastInput = {
  readonly tone: ToastTone;
  readonly textId: ParseKeys;
  readonly values?: ToastRegionEntry["values"];
  readonly reasonTextId?: ParseKeys;
  readonly action?: ToastAction;
};

export type ToastState = {
  readonly toasts: readonly ToastRegionEntry[];
};

export type ToastReducerAction =
  | { readonly type: "added"; readonly toast: ToastRegionEntry }
  | { readonly type: "dismissed"; readonly id: string }
  | { readonly type: "removed"; readonly id: string };

export type ToastContextValue = {
  readonly showToast: (input: ShowToastInput) => string;
  readonly dismissToast: (id: string) => void;
};

export type ToastProviderProps = {
  readonly placement: ToastRegionPlacement;
  readonly children: ReactNode;
};
