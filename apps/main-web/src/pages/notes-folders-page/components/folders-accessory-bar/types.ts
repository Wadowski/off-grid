// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type FoldersAccessoryBarProps = {
  readonly onNewFolder: () => void;
  readonly onCompose: () => void;
  readonly composing: boolean;
};
