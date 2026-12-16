// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, cssVar } from "@offgrid/ui";
import { filtersButtonDotStyle } from "./styles.js";
import type { FiltersButtonProps } from "./types.js";

export const FiltersButton = ({ active, onClick }: FiltersButtonProps) => (
  <Button
    variant="secondary"
    size="icon"
    ariaLabelTextId="notes.mobile.filters"
    onClick={onClick}
    data-testid="list-filters"
  >
    <MaterialIcon name="tune" size="20px" color={cssVar("color-fg")} />
    {active ? <span aria-hidden="true" style={filtersButtonDotStyle} /> : null}
  </Button>
);
