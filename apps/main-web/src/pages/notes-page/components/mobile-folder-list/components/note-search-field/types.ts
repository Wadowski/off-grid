// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type NoteSearchFieldProps = {
  readonly value: string;
  readonly folderName: string;
  readonly onChange: (value: string) => void;
};
