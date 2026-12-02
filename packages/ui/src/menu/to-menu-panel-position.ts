// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MENU_GAP_PX, MENU_GUTTER_PX } from "./constants.js";
import { toMenuPlacement } from "./to-menu-placement.js";
import type {
  MenuPanelSize,
  MenuPlacement,
  MenuPosition,
  MenuTriggerRect,
  MenuViewport,
} from "./types.js";

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), Math.max(min, max));

const toLeft = (trigger: MenuTriggerRect, panel: MenuPanelSize, viewport: MenuViewport): number =>
  clamp(trigger.right - panel.width, MENU_GUTTER_PX, viewport.width - panel.width - MENU_GUTTER_PX);

const toTop = (
  placement: MenuPlacement,
  trigger: MenuTriggerRect,
  panel: MenuPanelSize,
): number => (placement === "above" ? trigger.top - MENU_GAP_PX - panel.height : trigger.bottom + MENU_GAP_PX);

export const toMenuPanelPosition = (
  trigger: MenuTriggerRect,
  panel: MenuPanelSize,
  viewport: MenuViewport,
): MenuPosition => {
  const placement = toMenuPlacement(trigger, panel, viewport);
  return {
    placement,
    top: toTop(placement, trigger, panel),
    left: toLeft(trigger, panel, viewport),
  };
};
