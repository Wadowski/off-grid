// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { LIST_ROW_SELECTOR } from "./constants.js";

export const findListRowOf = (element: Element): HTMLElement | null =>
  element.closest<HTMLElement>(LIST_ROW_SELECTOR);
