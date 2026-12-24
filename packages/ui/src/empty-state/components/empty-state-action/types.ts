// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ButtonVariant } from "../../../button/types.js";

export type EmptyStateActionProps = {
  readonly textId: ParseKeys;
  readonly testId: string;
  readonly onClick?: () => void;
  readonly variant?: ButtonVariant;
  readonly iconName?: string;
};
