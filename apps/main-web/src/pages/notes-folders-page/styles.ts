// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { tokens } from "@offgrid/ui";
import type { CSSProperties } from "react";
import { SHELL_PHONE_CONTENT_HEIGHT } from "../../layouts/app-shell/styles.js";

export const notesFoldersPageStyle: CSSProperties = {
  display: "flex",
  flexDirection: "column",
  gap: tokens.space[5],
  minWidth: 0,
  minHeight: SHELL_PHONE_CONTENT_HEIGHT,
  padding: tokens.space[4],
};

export const folderRowFrameStyle: CSSProperties = {
  position: "relative",
};

export const folderRowActionsStyle: CSSProperties = {
  position: "absolute",
  top: "50%",
  right: "2.25rem",
  transform: "translateY(-50%)",
};
