// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { lazy, type ComponentType } from "react";
import type { RouteGroupLoader, RoutePageProps } from "../lazy-page/types.js";

export const createLazyPage = <Name extends string>(
  loadGroup: RouteGroupLoader<Name>,
  pageName: Name,
) =>
  lazy(async () => ({
    default: (await loadGroup())[pageName] as unknown as ComponentType<RoutePageProps>,
  }));
