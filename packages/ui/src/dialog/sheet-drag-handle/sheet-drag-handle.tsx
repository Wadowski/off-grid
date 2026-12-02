// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SheetDragHandleProps } from "./types.js";

export const SheetDragHandle = ({ handlers }: SheetDragHandleProps) => (
  <div
    aria-hidden="true"
    className="og-dialog-sheet-handle"
    data-testid="dialog-sheet-handle"
    onPointerDown={handlers.onPointerDown}
    onPointerMove={handlers.onPointerMove}
    onPointerUp={handlers.onPointerUp}
    onPointerCancel={handlers.onPointerCancel}
  >
    <span className="og-dialog-sheet-handle-pill" />
  </div>
);
