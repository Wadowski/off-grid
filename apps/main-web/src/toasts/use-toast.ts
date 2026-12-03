// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useContext } from "react";
import { ToastContext } from "./toast-context.js";
import type { ToastContextValue } from "./types.js";

export const useToast = (): ToastContextValue => {
  const toast = useContext(ToastContext);
  if (toast === undefined) {
    throw new Error("useToast must be used inside ToastProvider");
  }
  return toast;
};
