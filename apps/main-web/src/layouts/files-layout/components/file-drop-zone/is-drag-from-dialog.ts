// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { DragEvent } from "react";

export const isDragFromDialog = (event: DragEvent<HTMLElement>): boolean =>
  event.target instanceof Element && event.target.closest("dialog") !== null;
