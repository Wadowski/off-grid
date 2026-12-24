// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { InputHTMLAttributes, ReactNode } from "react";

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "style" | "className" | "type"
> & {
  readonly label: ReactNode;
  readonly variant?: "checkbox" | "switch";
  readonly labelClassName?: string;
  readonly appearance?: "filled" | "plain";
};
