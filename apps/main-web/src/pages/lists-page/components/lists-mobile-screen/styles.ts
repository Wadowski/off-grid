// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { SHELL_PHONE_CONTENT_HEIGHT } from "../../../../layouts/app-shell/styles.js";

export const listsMobileScreenStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[3],
  minWidth: 0,
  minHeight: SHELL_PHONE_CONTENT_HEIGHT,
};
