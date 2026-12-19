// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "../../../tokens.js";
import type { CSSProperties } from "react";

export const mobileListItemFrameStyle: CSSProperties = {
  position: "relative",
};

export const mobileListItemActionsSlotStyle: CSSProperties = {
  position: "absolute",
  top: tokens.space[1],
  right: tokens.space[1],
};
