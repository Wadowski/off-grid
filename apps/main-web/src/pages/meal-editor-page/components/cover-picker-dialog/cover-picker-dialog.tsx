// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, MaterialIcon, Text } from "@offgrid/ui";
import { useCallback, useRef, useState } from "react";
import { DEFAULT_FILES_SORT_ORDER } from "../../../../files/constants.js";
import { fetchFolderPage } from "../../../../files/fetch-folder-page.js";
import { isCoverImage } from "../../../../files/is-cover-image.js";
import type { Drive, FileEntry, FileListItem } from "../../../../files/types.js";
import { useDrives } from "../../../../files/use-drives.js";
import { usePagedItems } from "../../../../files/use-paged-items.js";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import { CoverNotice } from "../cover-notice/cover-notice.js";
import { CoverPickerImages } from "./components/cover-picker-images/cover-picker-images.js";
import { CoverPickerNavigation } from "./components/cover-picker-navigation/cover-picker-navigation.js";
import {
  pickerActionsStyle,
  pickerDialogStyle,
  pickerHeaderStyle,
  pickerSheetStyle,
} from "./styles.js";
import type { CoverPickerDialogProps, CoverPickerFolder } from "./types.js";

export const CoverPickerDialog = ({ onPick, onClose }: CoverPickerDialogProps) => {
  const narrow = useIsNarrow();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const drivesState = useDrives(true);
  const [chosenDriveId, setChosenDriveId] = useState<Drive["id"] | undefined>(undefined);
  const [trail, setTrail] = useState<readonly CoverPickerFolder[]>([]);
  const [selected, setSelected] = useState<FileEntry["id"] | undefined>(undefined);
  const drive =
    drivesState.drives.find((candidate) => candidate.id === chosenDriveId) ??
    drivesState.drives.find((candidate) => candidate.familyId === null);
  const driveId = drive?.id;
  const folderId = trail[trail.length - 1]?.id;
  const close = () => dialogRef.current?.close();

  const loadPage = useCallback(
    async (cursor: string | null) => {
      const page = await fetchFolderPage(
        driveId as Drive["id"],
        folderId ?? null,
        cursor,
        DEFAULT_FILES_SORT_ORDER,
      );
      return { items: page.items, nextCursor: page.nextCursor };
    },
    [driveId, folderId],
  );
  const contents = usePagedItems<FileListItem>(
    driveId === undefined ? null : `${driveId}:${folderId ?? ""}`,
    loadPage,
  );
  const folders = contents.items.filter((item) => item.isFolder);
  const images = contents.items.filter((item) => !item.isFolder && isCoverImage(item.mimeType));
  const loading = drivesState.status === "loading" || contents.status === "loading";
  const failed = drivesState.status === "failed" || contents.status === "failed";

  const openDrive = (id: string) => {
    setChosenDriveId(id as Drive["id"]);
    setTrail([]);
    setSelected(undefined);
  };

  const openTrail = (next: readonly CoverPickerFolder[]) => {
    setTrail(next);
    setSelected(undefined);
  };

  return (
    <Dialog
      dialogRef={dialogRef}
      labelledBy="cover-picker-heading"
      onClose={onClose}
      placement={narrow ? "sheet" : "center"}
      style={narrow ? pickerSheetStyle : pickerDialogStyle}
      testId="cover-picker-dialog"
    >
      <div style={pickerHeaderStyle}>
        <div id="cover-picker-heading">
          <Text variant="subheading" textId="food.coverPhoto.pickerHeading" />
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={close}
          ariaLabelTextId="food.coverPhoto.close"
          data-testid="cover-picker-close"
        >
          <MaterialIcon name="close" size="20px" color="currentColor" />
        </Button>
      </div>
      <CoverPickerNavigation
        drives={drivesState.drives}
        drive={drive}
        trail={trail}
        folders={folders}
        onOpenDrive={openDrive}
        onOpenTrail={openTrail}
      />
      {failed ? <Text variant="error" role="alert" textId="food.coverPhoto.loadFailed" /> : null}
      <CoverPickerImages
        images={images}
        selected={selected}
        settled={!loading && !failed}
        hasMore={contents.hasMore}
        loadingMore={contents.isLoadingMore}
        onSelect={setSelected}
        onLoadMore={() => void contents.loadMore()}
      />
      <CoverNotice />
      <div style={pickerActionsStyle}>
        <Button
          variant="secondary"
          fullWidth={narrow}
          onClick={close}
          data-testid="cover-picker-cancel"
        >
          <Text variant="action" textId="food.coverPhoto.cancel" />
        </Button>
        <Button
          fullWidth={narrow}
          disabled={selected === undefined}
          data-testid="cover-picker-use"
          onClick={() => {
            if (selected !== undefined) {
              onPick(selected);
              close();
            }
          }}
        >
          <Text variant="action" textId="food.coverPhoto.use" />
        </Button>
      </div>
    </Dialog>
  );
};
