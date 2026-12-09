// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DialogPlacement } from "./types.js";

export const dialogClassName = (
  className: string | undefined,
  placement: DialogPlacement,
  fullHeight: boolean,
): string =>
  [
    "og-dialog-glossy",
    placement === "sheet" ? "og-dialog-sheet" : undefined,
    placement === "sheet" && fullHeight ? "og-dialog-sheet-full" : undefined,
    className,
  ]
    .filter((part) => part !== undefined)
    .join(" ");
