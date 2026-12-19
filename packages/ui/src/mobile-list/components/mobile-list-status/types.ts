// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type MobileListStatusState =
  | { readonly kind: "loading" }
  | { readonly kind: "failed"; readonly onRetry: () => void }
  | { readonly kind: "empty"; readonly emptyTextId: ParseKeys };

export type MobileListStatusLabels = {
  readonly loadFailed: ParseKeys;
  readonly retry: ParseKeys;
  readonly empty: ParseKeys;
};

export type MobileListStatusTestIds = {
  readonly skeleton: string;
  readonly error: string;
  readonly retry: string;
  readonly empty: string;
};

export type MobileListStatusProps = {
  readonly labels: MobileListStatusLabels;
  readonly testIds: MobileListStatusTestIds;
  readonly state: MobileListStatusState;
};
