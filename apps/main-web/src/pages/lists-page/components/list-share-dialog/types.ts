// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type ListShareDialogProps = {
  readonly listId: string;
  readonly familyId: string | undefined;
  readonly ownerLabel: string | null;
  readonly onClose: () => void;
};
