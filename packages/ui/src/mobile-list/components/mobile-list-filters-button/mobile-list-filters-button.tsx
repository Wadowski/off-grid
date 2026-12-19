// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { cssVar } from "../../../css-var.js";
import { mobileListFiltersDotStyle } from "./styles.js";
import type { MobileListFiltersButtonProps } from "./types.js";

export const MobileListFiltersButton = ({
  labelTextId,
  testId,
  active,
  onClick,
}: MobileListFiltersButtonProps) => (
  <Button
    variant="secondary"
    size="icon"
    ariaLabelTextId={labelTextId}
    onClick={onClick}
    data-testid={testId}
  >
    <MaterialIcon name="tune" size="20px" color={cssVar("color-fg")} />
    {active ? <span aria-hidden="true" style={mobileListFiltersDotStyle} /> : null}
  </Button>
);
