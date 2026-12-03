// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { createLazyPage } from "../create-lazy-page/create-lazy-page.js";
import type { RouteGroupLoader } from "./types.js";

export const lazyPage = <Name extends string>(
  loadGroup: RouteGroupLoader<Name>,
  pageName: Name,
) => createLazyPage(loadGroup, pageName);
