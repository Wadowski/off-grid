// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties, PointerEvent, ReactNode, RefObject } from "react";

export type DialogPlacement = "center" | "sheet";

export type DialogProps = {
  readonly labelledBy: string;
  readonly onClose: () => void;
  readonly dialogRef?: RefObject<HTMLDialogElement | null>;
  readonly className?: string;
  readonly style?: CSSProperties;
  readonly dismissOnBackdropClick?: boolean;
  readonly onDismissRequest?: () => void;
  readonly placement?: DialogPlacement;
  readonly fullHeight?: boolean;
  readonly testId?: string;
  readonly children: ReactNode;
};

export type SheetDragHandlers = {
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (event: PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: (event: PointerEvent<HTMLElement>) => void;
};

export type SheetDragGesture = {
  readonly startY: number;
  readonly lastY: number;
  readonly lastTime: number;
  readonly velocity: number;
};
