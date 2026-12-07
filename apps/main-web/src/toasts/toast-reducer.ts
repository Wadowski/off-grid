// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ToastReducerAction, ToastState } from "./types.js";
import { closeOverflowToasts } from "./close-overflow-toasts.js";

export const toastReducer = (state: ToastState, action: ToastReducerAction): ToastState => {
  switch (action.type) {
    case "added":
      return { toasts: closeOverflowToasts([...state.toasts, action.toast]) };
    case "dismissed":
      return {
        toasts: state.toasts.map((toast) =>
          toast.id === action.id ? { ...toast, open: false } : toast,
        ),
      };
    case "removed":
      return { toasts: state.toasts.filter((toast) => toast.id !== action.id) };
  }
};
