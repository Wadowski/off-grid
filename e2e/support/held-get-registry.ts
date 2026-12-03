// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Page } from "@playwright/test";

const releasesOf = new WeakMap<Page, Map<string, () => void>>();

export const registryOf = (page: Page): Map<string, () => void> => {
  const existing = releasesOf.get(page);
  if (existing !== undefined) {
    return existing;
  }
  const created = new Map<string, () => void>();
  releasesOf.set(page, created);
  return created;
};
