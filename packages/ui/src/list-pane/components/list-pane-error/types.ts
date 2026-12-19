// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type ListPaneErrorLabels = {
  readonly message: ParseKeys;
  readonly retry: ParseKeys;
};

export type ListPaneErrorTestIds = {
  readonly root: string;
  readonly retry: string;
};

export type ListPaneErrorProps = {
  readonly labels: ListPaneErrorLabels;
  readonly testIds: ListPaneErrorTestIds;
  readonly onRetry: () => void;
};
