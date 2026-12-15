// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { PointerEvent, SyntheticEvent } from "react";
import { useEffect, useRef } from "react";
import { dialogClassName } from "./dialog-class-name.js";
import { dispatchCloseRequest } from "./dispatch-close-request.js";
import { SheetDragHandle } from "./sheet-drag-handle/sheet-drag-handle.js";
import { dialogBaseStyle } from "./styles.js";
import type { DialogProps } from "./types.js";
import { useDeferredClose } from "./use-deferred-close.js";
import { useSheetDrag } from "./use-sheet-drag.js";

export const Dialog = ({
  labelledBy,
  onClose,
  onDismissRequest,
  dialogRef,
  className,
  style,
  dismissOnBackdropClick = true,
  placement = "center",
  fullHeight = false,
  testId,
  children,
}: DialogProps) => {
  const ownRef = useRef<HTMLDialogElement>(null);
  const ref = dialogRef ?? ownRef;
  const handleClose = useDeferredClose(onClose);
  const sheetDrag = useSheetDrag(ref);
  const pressStartedOnBackdropRef = useRef(false);

  useEffect(() => {
    ref.current?.showModal();
  }, [ref]);

  const requestDismiss = (): void => {
    if (onDismissRequest !== undefined) {
      onDismissRequest();
      return;
    }
    const dialog = ref.current;
    if (dialog !== null && dispatchCloseRequest(dialog)) {
      dialog.close();
    }
  };

  const handleCancel =
    onDismissRequest === undefined
      ? undefined
      : (event: SyntheticEvent<HTMLDialogElement>): void => {
          event.preventDefault();
          onDismissRequest();
        };

  const handlePointerDown = (event: PointerEvent<HTMLDialogElement>): void => {
    pressStartedOnBackdropRef.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event: SyntheticEvent<HTMLDialogElement>): void => {
    const releasedOnBackdrop = event.target === event.currentTarget;
    if (dismissOnBackdropClick && releasedOnBackdrop && pressStartedOnBackdropRef.current) {
      requestDismiss();
    }
  };

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={dialogClassName(className, placement, fullHeight)}
      style={{ ...dialogBaseStyle, ...style }}
      onClose={handleClose}
      onCancel={handleCancel}
      onPointerDown={handlePointerDown}
      onClick={handleBackdropClick}
      data-testid={testId}
    >
      {placement === "sheet" ? <SheetDragHandle handlers={sheetDrag} /> : null}
      {children}
    </dialog>
  );
};
