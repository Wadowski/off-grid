// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type SearchDialogInputProps = {
  readonly query: string;
  readonly onQueryChange: (query: string) => void;
  readonly onClose: () => void;
};
