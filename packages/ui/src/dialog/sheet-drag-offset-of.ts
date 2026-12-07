// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SheetDragGesture } from "./types.js";

export const sheetDragOffsetOf = (gesture: SheetDragGesture): number =>
  Math.max(0, gesture.lastY - gesture.startY);
