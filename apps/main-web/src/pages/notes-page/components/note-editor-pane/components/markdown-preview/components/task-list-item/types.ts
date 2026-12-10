// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ReactNode } from "react";

export type TaskListItemProps = {
  readonly checked: boolean;
  readonly enabled: boolean;
  readonly onToggle: (checked: boolean) => void;
  readonly children?: ReactNode;
};
