// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { KeyboardEvent } from "react";
import { useRef } from "react";
import { useExitPresence } from "../exit-motion/use-exit-presence.js";
import { Button } from "../button/button.js";
import { MaterialIcon } from "../material-icon/material-icon.js";
import { Text } from "../text/text.js";
import { cssVar } from "../css-var.js";
import { TOAST_TONE_COLORS, TOAST_TONE_ICONS } from "./constants.js";
import { toastBodyStyle, toastStyle } from "./styles.js";
import type { ToastProps } from "./types.js";
import { useNotifyExited } from "./use-notify-exited.js";
import { useToastTimer } from "./use-toast-timer.js";

export const Toast = ({
  tone,
  textId,
  values,
  reasonTextId,
  action,
  durationMs,
  open,
  onDismiss,
  onExited,
}: ToastProps) => {
  const toastRef = useRef<HTMLDivElement>(null);
  const isRendered = useExitPresence(open, toastRef);
  const timer = useToastTimer(durationMs, onDismiss, open);
  useNotifyExited(open, isRendered, onExited);

  if (!isRendered) {
    return null;
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onDismiss();
    }
  };

  return (
    <div
      ref={toastRef}
      className="og-toast"
      style={toastStyle}
      data-testid="toast"
      data-tone={tone}
      data-state={open ? "open" : "closed"}
      onKeyDown={handleKeyDown}
      onPointerEnter={timer.onPointerEnter}
      onPointerLeave={timer.onPointerLeave}
      onFocus={timer.onFocus}
      onBlur={timer.onBlur}
    >
      <MaterialIcon name={TOAST_TONE_ICONS[tone]} size="1.25rem" color={TOAST_TONE_COLORS[tone]} />
      <div style={toastBodyStyle}>
        <Text variant="status" textId={textId} values={values} />
        {reasonTextId === undefined ? null : <Text variant="caption" textId={reasonTextId} />}
      </div>
      {action === undefined ? null : (
        <Button variant="ghost" size="small" onClick={action.onAction} data-testid="toast-action">
          <Text variant="action" textId={action.textId} />
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        ariaLabelTextId="toast.dismiss"
        onClick={onDismiss}
        data-testid="toast-dismiss"
      >
        <MaterialIcon name="close" size="1.25rem" color={cssVar("color-muted")} />
      </Button>
    </div>
  );
};
