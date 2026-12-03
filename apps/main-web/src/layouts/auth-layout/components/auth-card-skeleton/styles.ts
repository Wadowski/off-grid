// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";

export const AUTH_SKELETON_HEADING_WIDTH = "60%";
export const AUTH_SKELETON_FIELD_HEIGHT = "3rem";
export const AUTH_SKELETON_BUTTON_HEIGHT = "3rem";

export const authCardSkeletonStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[4],
};

export const authCardSkeletonFieldsStyle: CSSProperties = {
  display: "grid",
  gap: tokens.space[3],
};
