// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { dialogClassName } from "./dialog-class-name.js";
import { SheetDragHandle } from "./sheet-drag-handle/sheet-drag-handle.js";
import { dialogBaseStyle } from "./styles.js";
import type { DialogProps } from "./types.js";
import { useDeferredClose } from "./use-deferred-close.js";
import { useSheetDrag } from "./use-sheet-drag.js";

export const Dialog = ({
  labelledBy,
  onClose,
  dialogRef,
  className,
  style,
  dismissOnBackdropClick = false,
  placement = "center",
  fullHeight = false,
  testId,
  children,
}: DialogProps) => {
  const ownRef = useRef<HTMLDialogElement>(null);
  const ref = dialogRef ?? ownRef;
  const handleClose = useDeferredClose(onClose);
  const sheetDrag = useSheetDrag(ref);

  useEffect(() => {
    ref.current?.showModal();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={dialogClassName(className, placement, fullHeight)}
      style={{ ...dialogBaseStyle, ...style }}
      onClose={handleClose}
      onClick={
        dismissOnBackdropClick
          ? (event) => {
              if (event.target === ref.current) {
                ref.current?.close();
              }
            }
          : undefined
      }
      data-testid={testId}
    >
      {placement === "sheet" ? <SheetDragHandle handlers={sheetDrag} /> : null}
      {children}
    </dialog>
  );
};
