// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

export const resolveSameOriginLink = (target: EventTarget | null): URL | undefined => {
  if (!(target instanceof Element)) {
    return undefined;
  }
  const href = target.closest("a[href]")?.getAttribute("href");
  if (href === undefined || href === null) {
    return undefined;
  }
  const url = new URL(href, window.location.href);
  return url.origin === window.location.origin ? url : undefined;
};
