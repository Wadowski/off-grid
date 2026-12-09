// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type {
  BreadcrumbLabel,
  NoteEditorMode,
  NoteSaveStatus,
} from "../../../../../../notes/types.js";

export type EditorHeaderProps = {
  readonly breadcrumb: BreadcrumbLabel | null;
  readonly mode: NoteEditorMode;
  readonly onModeChange: (mode: NoteEditorMode) => void;
  readonly saveStatus: NoteSaveStatus | null;
  readonly onRetrySave: () => void;
  readonly trailing?: ReactNode;
};
