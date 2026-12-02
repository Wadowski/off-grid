// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useRef, type PointerEvent, type RefObject } from "react";
import { dispatchCloseRequest } from "./dispatch-close-request.js";
import { followSheetDragGesture } from "./follow-sheet-drag-gesture.js";
import { isDragPastThreshold } from "./is-drag-past-threshold.js";
import { isNarrowViewport } from "./is-narrow-viewport.js";
import { setSheetDragOffset } from "./set-sheet-drag-offset.js";
import { sheetDragOffsetOf } from "./sheet-drag-offset-of.js";
import { startSheetDragGesture } from "./start-sheet-drag-gesture.js";
import type { SheetDragGesture, SheetDragHandlers } from "./types.js";

const SHEET_OFF_SCREEN = "100%";
const SNAP_BACK = null;

export const useSheetDrag = (dialogRef: RefObject<HTMLDialogElement | null>): SheetDragHandlers => {
  const gestureRef = useRef<SheetDragGesture | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLElement>): void => {
    const dialog = dialogRef.current;
    if (dialog === null || !isNarrowViewport()) {
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    gestureRef.current = startSheetDragGesture(event.clientY, event.timeStamp);
    setSheetDragOffset(dialog, "0px", true);
  };

  const onPointerMove = (event: PointerEvent<HTMLElement>): void => {
    const dialog = dialogRef.current;
    const gesture = gestureRef.current;
    if (dialog === null || gesture === null) {
      return;
    }
    const next = followSheetDragGesture(gesture, event.clientY, event.timeStamp);
    gestureRef.current = next;
    setSheetDragOffset(dialog, `${sheetDragOffsetOf(next)}px`, true);
  };

  const onPointerUp = (event: PointerEvent<HTMLElement>): void => {
    const dialog = dialogRef.current;
    const gesture = gestureRef.current;
    gestureRef.current = null;
    if (dialog === null || gesture === null) {
      return;
    }
    const finished = followSheetDragGesture(gesture, event.clientY, event.timeStamp);
    const shouldClose = isDragPastThreshold(
      sheetDragOffsetOf(finished),
      dialog.offsetHeight,
      finished.velocity,
    );
    if (shouldClose && dispatchCloseRequest(dialog)) {
      setSheetDragOffset(dialog, SHEET_OFF_SCREEN, false);
      dialog.close();
      return;
    }
    setSheetDragOffset(dialog, SNAP_BACK, false);
  };

  const onPointerCancel = (): void => {
    const dialog = dialogRef.current;
    gestureRef.current = null;
    if (dialog !== null) {
      setSheetDragOffset(dialog, SNAP_BACK, false);
    }
  };

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
};
