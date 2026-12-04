// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ToastRegion } from "@offgrid/ui";
import { useCallback, useMemo, useReducer } from "react";
import { ToastContext } from "./toast-context.js";
import { createRandomHexId } from "../ids/create-random-hex-id.js";
import { toToastEntry } from "./to-toast-entry.js";
import { toastReducer } from "./toast-reducer.js";
import { TOAST_ID_BYTES } from "./constants.js";
import type { ShowToastInput, ToastProviderProps, ToastState } from "./types.js";

const INITIAL_TOAST_STATE: ToastState = { toasts: [] };

export const ToastProvider = ({ placement, children }: ToastProviderProps) => {
  const [state, dispatch] = useReducer(toastReducer, INITIAL_TOAST_STATE);

  const showToast = useCallback((input: ShowToastInput): string => {
    const id = createRandomHexId(TOAST_ID_BYTES);
    dispatch({ type: "added", toast: toToastEntry(id, input) });
    return id;
  }, []);
  const dismissToast = useCallback((id: string) => dispatch({ type: "dismissed", id }), []);
  const removeToast = useCallback((id: string) => dispatch({ type: "removed", id }), []);
  const value = useMemo(() => ({ showToast, dismissToast }), [showToast, dismissToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastRegion
        placement={placement}
        toasts={state.toasts}
        onDismiss={dismissToast}
        onExited={removeToast}
      />
    </ToastContext.Provider>
  );
};
