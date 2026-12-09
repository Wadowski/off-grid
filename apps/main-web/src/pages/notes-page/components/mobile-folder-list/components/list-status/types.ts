// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListStatusProps =
  | { readonly kind: "loading" }
  | { readonly kind: "failed"; readonly onRetry: () => void }
  | {
      readonly kind: "empty";
      readonly emptyTextId: "notes.list.empty" | "notes.mobile.emptySearch" | "notes.shared.empty";
    };
