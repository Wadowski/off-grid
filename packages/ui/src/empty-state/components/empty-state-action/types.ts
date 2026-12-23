// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";

export type EmptyStateActionProps = {
  readonly textId: ParseKeys;
  readonly testId: string;
  readonly onClick?: () => void;
  readonly variant?: "primary" | "secondary";
  readonly iconName?: string;
};
