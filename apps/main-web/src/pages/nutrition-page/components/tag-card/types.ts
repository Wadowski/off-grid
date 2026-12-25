// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ParseKeys } from "i18next";
import type { ReactNode } from "react";

export type TagCardProps = {
  readonly headingTextId: ParseKeys;
  readonly testId: string;
  readonly emptyTextId: ParseKeys;
  readonly tags: readonly { readonly id: string; readonly content: ReactNode }[];
};
