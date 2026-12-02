// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useContext, type ComponentType } from "react";
import { RouteAttemptContext } from "../route-attempt-context/route-attempt-context.js";
import { createLazyPage } from "../create-lazy-page/create-lazy-page.js";
import type { RouteGroupLoader, RoutePageProps } from "./types.js";

export const lazyPage = <Name extends string>(
  loadGroup: RouteGroupLoader<Name>,
  pageName: Name,
) => {
  const pagesByAttempt = new Map<number, ComponentType<RoutePageProps>>();
  const RoutePage = (props: RoutePageProps) => {
    const attempt = useContext(RouteAttemptContext);
    const Page = pagesByAttempt.get(attempt) ?? createLazyPage(loadGroup, pageName);
    pagesByAttempt.set(attempt, Page);
    return <Page {...props} />;
  };
  return RoutePage;
};
