// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { routeGroupForPath } from "../route-group-for-path/route-group-for-path.js";
import { prefetchRoute } from "../prefetch-route/prefetch-route.js";
import { resolveSameOriginLink } from "../resolve-same-origin-link/resolve-same-origin-link.js";

export const prefetchLinkTarget = (target: EventTarget | null): void => {
  const url = resolveSameOriginLink(target);
  if (url === undefined) {
    return;
  }
  const loadGroup = routeGroupForPath(url.pathname);
  if (loadGroup !== undefined) {
    prefetchRoute(loadGroup);
  }
};
