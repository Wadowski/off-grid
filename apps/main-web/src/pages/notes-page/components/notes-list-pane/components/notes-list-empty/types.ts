// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type NotesListEmptyProps = {
  readonly variant: "collection" | "noMatch" | "todo";
  readonly onClearFilter?: () => void;
};
