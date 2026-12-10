// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type NoteTitleFieldProps = {
  readonly title: string;
  readonly readOnly: boolean;
  readonly onChange: (title: string) => void;
  readonly onBlur: () => void;
};
