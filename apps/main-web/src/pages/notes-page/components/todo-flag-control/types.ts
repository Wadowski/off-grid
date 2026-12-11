// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type TodoFlagControlProps = {
  readonly noteId: string;
  readonly familyId: string | undefined;
  readonly todo: boolean;
  readonly todoDueOn: string | null;
  readonly disabled: boolean;
  readonly placement: "center" | "sheet";
  readonly openRequest: number;
  readonly dialogOnly: boolean;
  readonly onChanged: () => void;
};

export type TodoFlagDialogMode = "mark" | "edit";
