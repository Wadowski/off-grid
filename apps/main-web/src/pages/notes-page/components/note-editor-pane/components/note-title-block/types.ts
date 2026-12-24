// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type NoteTitleBlockProps = {
  readonly title: ReactNode;
  readonly isFamily: boolean;
  readonly ownerLabel: string | null;
  readonly updatedAt: Date | string | undefined;
  readonly pinned: boolean;
  readonly sharedChip: ReactNode;
};
