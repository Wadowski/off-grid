// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListDetailStatusKind = "loading" | "failed" | "empty";

export type ListDetailStatusProps = {
  readonly status: ListDetailStatusKind;
  readonly onRetry: () => void;
};
