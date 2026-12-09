// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text } from "@offgrid/ui";
import { platformOfNavigator } from "./platform-of-navigator.js";
import { shortcutLabelFor } from "./shortcut-label-for.js";
import type { HeaderSearchProps } from "./types.js";

export const HeaderSearch = ({ onOpen, onPreload }: HeaderSearchProps) => (
  <div className="og-header-search">
    <Button
      variant="secondary"
      align="start"
      fullWidth
      ariaLabelTextId="shell.searchPlaceholder"
      aria-haspopup="dialog"
      aria-keyshortcuts="Control+K Meta+K"
      data-testid="header-search"
      onClick={onOpen}
      onPointerEnter={onPreload}
      onFocus={onPreload}
    >
      <MaterialIcon name="search" size="18px" color="currentColor" />
      <Text variant="body" element="span" textId="shell.searchPlaceholder" />
      <Text variant="caption" element="span" value={shortcutLabelFor(platformOfNavigator())} />
    </Button>
  </div>
);
