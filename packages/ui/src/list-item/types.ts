// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties, ReactNode } from "react";

export type ListItemState = "entering" | "present" | "leaving";

export type SiblingDirection = "nextElementSibling" | "previousElementSibling";

export type ListItemProps = {
  readonly children: ReactNode;
  readonly style?: CSSProperties;
  readonly testId?: string;
  readonly isEntering: boolean;
  readonly isExiting: boolean;
  readonly onEntered: () => void;
  readonly onExited: () => void;
};
