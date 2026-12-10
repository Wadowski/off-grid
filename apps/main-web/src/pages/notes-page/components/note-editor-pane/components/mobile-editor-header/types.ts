// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { BreadcrumbLabel, NoteEditorMode } from "../../../../../../notes/types.js";

export type MobileEditorHeaderProps = {
  readonly backTo: string;
  readonly backLabel: BreadcrumbLabel | null;
  readonly mode?: NoteEditorMode;
  readonly onModeChange?: (mode: NoteEditorMode) => void;
  readonly trailing?: ReactNode;
};
