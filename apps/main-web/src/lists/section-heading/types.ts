// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type SectionHeadingTone = "accent" | "muted";

export type SectionHeadingProps = {
  readonly label: ReactNode;
  readonly icon?: string;
  readonly tone?: SectionHeadingTone;
  readonly trailing?: ReactNode;
};
