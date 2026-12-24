// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type ListPaneProps = {
  readonly label: string;
  readonly testId: string;
  readonly frame?: "panel" | "plain";
  readonly children: ReactNode;
};
