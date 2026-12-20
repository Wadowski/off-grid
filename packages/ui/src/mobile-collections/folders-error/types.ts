// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type FoldersErrorProps = {
  readonly message: ReactNode;
  readonly retryLabel: ReactNode;
  readonly onRetry: () => void;
  readonly testId?: string;
  readonly retryTestId?: string;
};
