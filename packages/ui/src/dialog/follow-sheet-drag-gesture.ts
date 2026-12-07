// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SheetDragGesture } from "./types.js";

export const followSheetDragGesture = (
  gesture: SheetDragGesture,
  clientY: number,
  timeStamp: number,
): SheetDragGesture => ({
  startY: gesture.startY,
  lastY: clientY,
  lastTime: timeStamp,
  velocity: (clientY - gesture.lastY) / Math.max(1, timeStamp - gesture.lastTime),
});
