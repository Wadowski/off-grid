// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CSSProperties, ReactNode } from "react";

export type ListItemState = "entering" | "present" | "leaving";

export type SiblingDirection = "nextElementSibling" | "previousElementSibling";

export type ListItemMotion = {
  readonly isEntering: boolean;
  readonly isExiting: boolean;
  readonly onEntered: () => void;
  readonly onExited: () => void;
};

export type ListItemMotionAttributes = {
  readonly "data-state": ListItemState;
  readonly inert: true | undefined;
  readonly "aria-hidden": true | undefined;
};

export type ListItemProps = ListItemMotion & {
  readonly children: ReactNode;
  readonly style?: CSSProperties;
  readonly testId?: string;
};
