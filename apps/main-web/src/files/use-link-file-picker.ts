// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_FILES_SORT_ORDER,
  LINK_FILE_PICKER_PAGE_SIZE,
  LINK_FILE_PICKER_SEARCH_DEBOUNCE_MS,
} from "./constants.js";
import { fetchFolderPage } from "./fetch-folder-page.js";
import { searchFiles } from "./files-api.js";
import { toBrowsePickerRow } from "./to-browse-picker-row.js";
import { toLinkableDrives } from "./to-linkable-drives.js";
import { toSearchPickerRow } from "./to-search-picker-row.js";
import { useDebouncedValue } from "./use-debounced-value.js";
import { useDrives } from "./use-drives.js";
import { usePagedItems } from "./use-paged-items.js";
import type {
  Drive,
  FileListItem,
  FileSearchHit,
  LinkFilePickerFolder,
  LinkFilePickerLocation,
  LinkFilePickerRow,
  LinkFilePickerState,
  PagedItemsPage,
} from "./types.js";

const TOP_LEVEL: LinkFilePickerLocation = { drive: null, trail: [] };

export const useLinkFilePicker = (
  eventFamilyId: Drive["familyId"],
  searchText: string,
): LinkFilePickerState => {
  const drivesState = useDrives(true);
  const drives = useMemo(
    () => toLinkableDrives(drivesState.drives, eventFamilyId),
    [drivesState.drives, eventFamilyId],
  );
  const driveIds = useMemo(() => drives.map((drive) => drive.id), [drives]);
  const [location, setLocation] = useState<LinkFilePickerLocation>(TOP_LEVEL);
  const query = useDebouncedValue(searchText.trim(), LINK_FILE_PICKER_SEARCH_DEBOUNCE_MS);
  const searching = query !== "";
  const drivesReady = drivesState.status === "ready";
  const currentDriveId = location.drive?.id ?? null;
  const currentFolderId = location.trail[location.trail.length - 1]?.id ?? null;

  const loadBrowsePage = useCallback(
    async (cursor: string | null): Promise<PagedItemsPage<FileListItem>> => {
      if (currentDriveId === null) {
        return { items: [], nextCursor: null };
      }
      const page = await fetchFolderPage(
        currentDriveId,
        currentFolderId,
        cursor,
        DEFAULT_FILES_SORT_ORDER,
      );
      return { items: page.items, nextCursor: page.nextCursor };
    },
    [currentDriveId, currentFolderId],
  );

  const loadSearchPage = useCallback(
    async (cursor: string | null): Promise<PagedItemsPage<FileSearchHit>> => {
      const result = await searchFiles({
        q: query,
        driveId: [...driveIds],
        limit: LINK_FILE_PICKER_PAGE_SIZE,
        ...(cursor === null ? {} : { cursor }),
      });
      return {
        items: result.items.flatMap((item) => (item.isFolder ? [] : [item])),
        nextCursor: result.nextCursor,
      };
    },
    [query, driveIds],
  );

  const browseKey =
    currentDriveId !== null && !searching
      ? `browse:${currentDriveId}:${currentFolderId ?? ""}`
      : null;
  const searchKey =
    searching && drivesReady && driveIds.length > 0
      ? `search:${query}:${driveIds.join(",")}`
      : null;
  const browse = usePagedItems(browseKey, loadBrowsePage);
  const search = usePagedItems(searchKey, loadSearchPage);

  const atTopLevel = location.drive === null && !searching;
  const driveCaption = (driveId: Drive["id"]) =>
    drives.find((drive) => drive.id === driveId)?.name ?? null;

  if (atTopLevel) {
    return {
      drives,
      location,
      searching,
      rows: drives.map((drive): LinkFilePickerRow => ({ kind: "drive", drive })),
      status: drivesState.status,
      hasMore: false,
      isLoadingMore: false,
      loadMoreFailed: false,
      loadMore: async () => undefined,
      retry: drivesState.refresh,
      openDrive: (drive) => setLocation({ drive, trail: [] }),
      openFolder: (folder: LinkFilePickerFolder) =>
        setLocation((current) => ({ ...current, trail: [...current.trail, folder] })),
      goBack: () => undefined,
    };
  }

  const pageSource = searching ? search : browse;
  const sourceStatus = searching && !drivesReady ? drivesState.status : pageSource.status;
  const rows: LinkFilePickerRow[] = searching
    ? search.items.map((hit) => toSearchPickerRow(hit, driveCaption(hit.driveId)))
    : browse.items.map(toBrowsePickerRow);

  return {
    drives,
    location,
    searching,
    rows,
    status: sourceStatus,
    hasMore: pageSource.hasMore,
    isLoadingMore: pageSource.isLoadingMore,
    loadMoreFailed: pageSource.loadMoreFailed,
    loadMore: pageSource.loadMore,
    retry: searching && !drivesReady ? drivesState.refresh : pageSource.retry,
    openDrive: (drive) => setLocation({ drive, trail: [] }),
    openFolder: (folder) =>
      setLocation((current) => ({ ...current, trail: [...current.trail, folder] })),
    goBack: () =>
      setLocation((current) =>
        current.trail.length === 0
          ? TOP_LEVEL
          : { drive: current.drive, trail: current.trail.slice(0, -1) },
      ),
  };
};
