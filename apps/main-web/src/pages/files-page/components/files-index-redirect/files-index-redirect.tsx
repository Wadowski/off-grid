// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Navigate, useOutletContext } from "react-router-dom";
import { useMinimumSkeletonTime } from "../../../../async-resource/use-minimum-skeleton-time.js";
import { ItemNotFound } from "../../../../errors/item-not-found/item-not-found.js";
import { FolderLoadFailed } from "../../../../errors/folder-load-failed/folder-load-failed.js";
import { PHONE_CHROME_MEDIA_QUERY } from "../../../../constants.js";
import { toFolderPath } from "../../../../files/to-folder-path.js";
import { toPersonalDriveId } from "../../../../files/to-personal-drive-id.js";
import { useFilesViewPreference } from "../../../../files/use-files-view-preference.js";
import { useMediaQuery } from "../../../../media/use-media-query.js";
import type { FilesOutletContext } from "../../../../layouts/files-layout/types.js";
import { FolderLoading } from "../folder-loading/folder-loading.js";
import { toFolderLoadingLayout } from "../../to-folder-loading-layout.js";

export const FilesIndexRedirect = () => {
  const switcher = useOutletContext<FilesOutletContext>();
  const phone = useMediaQuery(PHONE_CHROME_MEDIA_QUERY);
  const { preference } = useFilesViewPreference();
  const personalDriveId = toPersonalDriveId(switcher.drives);
  const shownStatus = useMinimumSkeletonTime(switcher.status);

  if (shownStatus === "loading") {
    return <FolderLoading layout={toFolderLoadingLayout(phone, preference.view)} />;
  }
  if (switcher.status === "failed") {
    return (
      <FolderLoadFailed
        errorTextId={switcher.errorTextId ?? "files.errors.failed"}
        onRetry={switcher.onRetry}
      />
    );
  }
  if (personalDriveId === null) {
    return <ItemNotFound kind="folder" />;
  }
  return <Navigate to={toFolderPath(personalDriveId)} replace />;
};
