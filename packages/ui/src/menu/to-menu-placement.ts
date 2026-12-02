// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MENU_GAP_PX, MENU_GUTTER_PX } from "./constants.js";
import type { MenuPanelSize, MenuPlacement, MenuTriggerRect, MenuViewport } from "./types.js";

export const toMenuPlacement = (
  trigger: MenuTriggerRect,
  panel: MenuPanelSize,
  viewport: MenuViewport,
): MenuPlacement => {
  const below = trigger.bottom + MENU_GAP_PX;
  const fitsBelow = below + panel.height <= viewport.height - MENU_GUTTER_PX;
  const above = trigger.top - MENU_GAP_PX - panel.height;
  const fitsAbove = above >= MENU_GUTTER_PX;
  return !fitsBelow && fitsAbove ? "above" : "below";
};
