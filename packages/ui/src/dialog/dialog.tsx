// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useEffect, useRef } from "react";
import { dialogBaseStyle } from "./styles.js";
import type { DialogProps } from "./types.js";
import { useDeferredClose } from "./use-deferred-close.js";

const dialogClassName = (className: string | undefined): string =>
  className === undefined ? "og-dialog-glossy" : `og-dialog-glossy ${className}`;

export const Dialog = ({
  labelledBy,
  onClose,
  dialogRef,
  className,
  style,
  dismissOnBackdropClick = false,
  testId,
  children,
}: DialogProps) => {
  const ownRef = useRef<HTMLDialogElement>(null);
  const ref = dialogRef ?? ownRef;
  const handleClose = useDeferredClose(onClose);

  useEffect(() => {
    ref.current?.showModal();
  }, [ref]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={labelledBy}
      className={dialogClassName(className)}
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
      {children}
    </dialog>
  );
};
