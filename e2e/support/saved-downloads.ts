// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { Download, Page } from "@playwright/test";

const savedDownloads = new WeakMap<Page, Download>();

export const rememberSavedDownload = (page: Page, download: Download): void => {
  savedDownloads.set(page, download);
};

export const savedDownloadOf = (page: Page): Download => {
  const download = savedDownloads.get(page);
  if (download === undefined) {
    throw new Error("The browser has not saved a file in this scenario.");
  }
  return download;
};
