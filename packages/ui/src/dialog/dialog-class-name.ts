// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DialogPlacement } from "./types.js";

export const dialogClassName = (
  className: string | undefined,
  placement: DialogPlacement,
): string =>
  ["og-dialog-glossy", placement === "sheet" ? "og-dialog-sheet" : undefined, className]
    .filter((part) => part !== undefined)
    .join(" ");
