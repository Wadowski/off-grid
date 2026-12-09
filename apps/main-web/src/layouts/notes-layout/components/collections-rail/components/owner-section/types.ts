// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";
import type { NoteSelection, OwnerCollections } from "../../../../../../notes/types.js";

export type OwnerSectionProps = {
  readonly owner: string;
  readonly heading: ReactNode;
  readonly icon: string;
  readonly count?: number;
  readonly collections: OwnerCollections;
  readonly selection: NoteSelection;
  readonly treeLabel: string;
  readonly showSmartViews: boolean;
  readonly onSelectFolder: (folderId: string) => void;
  readonly onRetry: () => void;
  readonly testId: string;
};
