// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { ComponentType } from "react";

export type RouteGroupLoader<Name extends string> = () => Promise<
  Record<Name, ComponentType<never>>
>;

export type RoutePageProps = Record<string, unknown>;
