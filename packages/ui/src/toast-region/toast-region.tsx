// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import type { Translate } from "../button/types.js";
import { Toast } from "../toast/toast.js";
import { toastRegionStyle, toastStackStyle } from "./styles.js";
import type { ToastRegionEntry, ToastRegionProps } from "./types.js";

export const ToastRegion = ({ placement, toasts, onDismiss, onExited }: ToastRegionProps) => {
  const { t } = useTranslation();
  const translate = t as unknown as Translate;
  const politeToasts = toasts.filter((toast) => toast.tone !== "error");
  const alertToasts = toasts.filter((toast) => toast.tone === "error");
  const renderToast = ({ id, ...toast }: ToastRegionEntry) => (
    <Toast key={id} {...toast} onDismiss={() => onDismiss(id)} onExited={() => onExited(id)} />
  );

  return (
    <div
      role="region"
      aria-label={translate("toast.regionLabel")}
      style={toastRegionStyle(placement)}
      data-testid="toast-region"
    >
      <div
        role="status"
        aria-live="polite"
        style={toastStackStyle}
        data-testid="toast-polite-region"
      >
        {politeToasts.map(renderToast)}
      </div>
      <div role="alert" style={toastStackStyle} data-testid="toast-alert-region">
        {alertToasts.map(renderToast)}
      </div>
    </div>
  );
};
