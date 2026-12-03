// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useRef } from "react";
import { useListItemMotion } from "./use-list-item-motion.js";
import type { ListItemProps } from "./types.js";

export const ListItem = ({ children, style, testId, ...motion }: ListItemProps) => {
  const itemRef = useRef<HTMLLIElement>(null);
  const motionAttributes = useListItemMotion(itemRef, motion);

  return (
    <li
      ref={itemRef}
      className="og-list-item"
      style={style}
      data-testid={testId}
      {...motionAttributes}
    >
      <div className="og-list-item-inner">{children}</div>
    </li>
  );
};
