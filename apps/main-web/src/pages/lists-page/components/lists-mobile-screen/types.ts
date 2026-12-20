// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type ListsMobileScreenProps = {
  readonly title: ReactNode;
  readonly subtitle?: ReactNode;
  readonly backTo?: string;
  readonly testId: string;
  readonly children: ReactNode;
};
