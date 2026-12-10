// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties } from "react";
import { notesPaneStyle } from "../../styles.js";

export const notesEditorPaneStyle: CSSProperties = {
  ...notesPaneStyle,
  position: "relative",
  alignContent: "start",
};
