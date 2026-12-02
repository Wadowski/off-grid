// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { NOTIFICATIONS_MODAL_MAX_HEIGHT } from "./constants.js";

export const notificationsModalSheetStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  maxHeight: NOTIFICATIONS_MODAL_MAX_HEIGHT,
  minHeight: 0,
};

export const notificationsModalChipsStyle: CSSProperties = {
  padding: `${tokens.space[1]} ${tokens.space[4]} ${tokens.space[3]}`,
  minWidth: 0,
};
