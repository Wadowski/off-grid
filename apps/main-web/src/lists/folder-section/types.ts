// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type FolderSectionProps = {
  readonly heading: ReactNode;
  readonly rows: ReactNode[];
  readonly emptyTextId?: "notes.rail.folderEmpty" | "notes.shared.empty";
  readonly testId?: string;
};
