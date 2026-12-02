// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { finishingPropertyOf } from "./finishing-property-of.js";

export const isPanelFadeEnd = (element: HTMLElement, event: Event): boolean =>
  event.target === element && Reflect.get(event, "propertyName") === finishingPropertyOf(element);
