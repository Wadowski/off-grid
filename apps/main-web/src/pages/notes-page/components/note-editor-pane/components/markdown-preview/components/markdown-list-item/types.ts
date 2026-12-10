// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type MarkdownListItemProps = {
  readonly children?: ReactNode;
  readonly sourceLine?: number;
};

export type TaskInputProps = {
  readonly type?: string;
  readonly checked?: boolean;
};
