// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon } from "@offgrid/ui";
import type { HeaderSearchIconProps } from "./types.js";

export const HeaderSearchIcon = ({ onOpen, onPreload }: HeaderSearchIconProps) => (
  <span className="og-header-search-icon">
    <Button
      variant="ghost"
      size="icon"
      ariaLabelTextId="shell.search.open"
      aria-haspopup="dialog"
      data-testid="header-search-icon"
      onClick={onOpen}
      onPointerEnter={onPreload}
      onFocus={onPreload}
    >
      <MaterialIcon name="search" size="20px" color="currentColor" />
    </Button>
  </span>
);
