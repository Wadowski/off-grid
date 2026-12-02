// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SheetDragGesture } from "./types.js";

export const startSheetDragGesture = (clientY: number, timeStamp: number): SheetDragGesture => ({
  startY: clientY,
  lastY: clientY,
  lastTime: timeStamp,
  velocity: 0,
});
