// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { MenuAction } from "../../types.js";

export type MenuItemRole = "menuitem" | "button";

export type MenuItemProps = Omit<MenuAction, "id"> & {
  readonly role?: MenuItemRole;
  readonly tabIndex?: number;
};
