// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { FocusEvent } from "react";
import type { TextValues } from "../text/types.js";

export type ToastTone = "success" | "info" | "error";

export type ToastAction = {
  readonly textId: ParseKeys;
  readonly onAction: () => void;
};

export type ToastProps = {
  readonly tone: ToastTone;
  readonly textId: ParseKeys;
  readonly values?: TextValues;
  readonly reasonTextId?: ParseKeys;
  readonly action?: ToastAction;
  readonly durationMs: number;
  readonly open: boolean;
  readonly onDismiss: () => void;
  readonly onExited?: () => void;
};

export type ToastTimerHold = "pointer" | "focus";

export type ToastTimerHandlers = {
  readonly onPointerEnter: () => void;
  readonly onPointerLeave: () => void;
  readonly onFocus: () => void;
  readonly onBlur: (event: FocusEvent<HTMLElement>) => void;
};
