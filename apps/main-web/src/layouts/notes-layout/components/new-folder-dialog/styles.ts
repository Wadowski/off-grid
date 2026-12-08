// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const newFolderDialogStyle: CSSProperties = {
  width: "min(100%, 24rem)",
};

export const newFolderDialogContentStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
};
