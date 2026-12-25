// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type MobileDetailTopBarProps = {
  readonly title: ReactNode;
  readonly backTo: string;
  readonly trailing?: ReactNode;
};
