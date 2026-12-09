// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type FiltersSheetProps = {
  readonly initialOpenTodosOnly: boolean;
  readonly onApply: (openTodosOnly: boolean) => void;
  readonly onClose: () => void;
};
