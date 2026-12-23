// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export type MealCoverFieldProps = {
  readonly coverFileId: string | undefined;
  readonly onChange: (coverFileId: string | undefined) => void;
};
