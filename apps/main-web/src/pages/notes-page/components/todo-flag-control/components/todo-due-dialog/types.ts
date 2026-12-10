// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type TodoDueDialogProps = {
  readonly mode: "mark" | "edit";
  readonly initialDueOn: string | null;
  readonly placement: "center" | "sheet";
  readonly saving: boolean;
  readonly failed: boolean;
  readonly onConfirm: (dueOn: string | null) => void;
  readonly onCancel: () => void;
};
