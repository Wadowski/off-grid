// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";
import type { TreeNode } from "../../tree/types.js";
import type { RailLinkRenderer, RailSectionLink, RailStatus } from "../types.js";

export type OwnerSectionTestIds = {
  readonly section: string;
  readonly error: string;
  readonly empty: string;
  readonly tree: string;
  readonly nodePrefix: string;
};

export type OwnerSectionEmptyLabels = {
  readonly titleTextId: ParseKeys;
  readonly hintTextId: ParseKeys;
};

export type OwnerSectionProps = {
  readonly testIds: OwnerSectionTestIds;
  readonly emptyLabels: OwnerSectionEmptyLabels;
  readonly heading: ReactNode;
  readonly icon: string;
  readonly count?: number;
  readonly status: RailStatus;
  readonly treeLabel: string;
  readonly leadingLinks: readonly RailSectionLink[];
  readonly trailingLinks: readonly RailSectionLink[];
  readonly nodes: readonly TreeNode[];
  readonly selectedFolderId: string | null;
  readonly onSelectFolder: (folderId: string) => void;
  readonly renderLink: RailLinkRenderer;
  readonly onRetry: () => void;
};
