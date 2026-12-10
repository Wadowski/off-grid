// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { SearchNavigation, SearchResultItem } from "../types.js";

export const openFileSearchResult = (
  item: SearchResultItem,
  navigation: SearchNavigation,
): void => {
  const { target } = item;
  if (target.kind === "file") {
    navigation.navigateTo(
      `/files/${encodeURIComponent(target.driveId)}/file/${encodeURIComponent(target.fileId)}`,
    );
  }
  if (target.kind === "folder") {
    navigation.navigateTo(
      `/files/${encodeURIComponent(target.driveId)}/folder/${encodeURIComponent(target.folderId)}`,
    );
  }
};
