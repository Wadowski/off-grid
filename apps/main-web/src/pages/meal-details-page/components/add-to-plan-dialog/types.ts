// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type AddToPlanDialogProps = {
  readonly mealId: string;
  readonly onCancel: () => void;
  readonly onAdded: (date: string) => void;
};
