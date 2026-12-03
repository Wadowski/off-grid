// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useRetainedNavIndex } from "./use-retained-nav-index.js";
import { navIndicatorStyle } from "./styles.js";
import type { NavIndicatorProps } from "./types.js";

// A decorative marker behind (sidebar) or above (tab bar) the nav items. It is
// hidden from assistive technology; the active item still carries aria-current.
export const NavIndicator = ({ orientation, index, count, testId }: NavIndicatorProps) => {
  const position = useRetainedNavIndex(index);

  return (
    <span
      aria-hidden="true"
      className={`og-nav-indicator og-nav-indicator-${orientation}`}
      data-active={index >= 0 ? "true" : "false"}
      data-testid={testId}
      style={navIndicatorStyle(position, count)}
    />
  );
};
