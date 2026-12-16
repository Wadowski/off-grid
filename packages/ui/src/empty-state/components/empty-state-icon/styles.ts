// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar } from "../../../css-var.js";

export const emptyStateIconTileColors = {
  accent: {
    background: cssVar("color-accent-soft"),
    color: cssVar("color-primary"),
  },
  folder: {
    background: cssVar("color-file-folder-soft"),
    color: cssVar("color-file-folder"),
  },
} as const;
