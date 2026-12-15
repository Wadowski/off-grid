// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type DiscardChangesDialogProps = {
  readonly onKeepEditing: () => void;
  readonly onDiscard: () => void;
};

export type UseDiscardGuardOptions = {
  readonly dirty: boolean;
  readonly close: () => void;
};

export type DiscardGuard = {
  readonly confirmOpen: boolean;
  readonly requestClose: () => void;
  readonly keepEditing: () => void;
  readonly discard: () => void;
};
