// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type FolderRowProps = {
  readonly to: string;
  readonly icon: string;
  readonly label: ReactNode;
  readonly count?: number;
  readonly testId?: string;
};
