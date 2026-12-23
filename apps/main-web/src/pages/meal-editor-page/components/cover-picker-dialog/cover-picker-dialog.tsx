// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, MaterialIcon, Text } from "@offgrid/ui";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { DEFAULT_FILES_SORT_ORDER } from "../../../../files/constants.js";
import { fetchFolderPage } from "../../../../files/fetch-folder-page.js";
import { isCoverImage } from "../../../../files/is-cover-image.js";
import type { Drive, FileEntry, FileListItem } from "../../../../files/types.js";
import { useDrives } from "../../../../files/use-drives.js";
import { usePagedItems } from "../../../../files/use-paged-items.js";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import { ChoiceChips } from "../../../meal-discovery-page/components/choice-chips/choice-chips.js";
import { CoverNotice } from "../cover-notice/cover-notice.js";
import { CoverThumbnail } from "./cover-thumbnail.js";
import {
  pickerActionsStyle,
  pickerDialogStyle,
  pickerGridStyle,
  pickerHeaderStyle,
  pickerRowStyle,
  pickerSheetStyle,
} from "./styles.js";
import type { CoverPickerDialogProps, CoverPickerFolder } from "./types.js";

export const CoverPickerDialog = ({ onPick, onClose }: CoverPickerDialogProps) => {
  const { t } = useTranslation();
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

  const driveLabel = (candidate: Drive) =>
    candidate.familyId === null ? t("food.coverPhoto.myFiles") : candidate.name;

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
        <Button variant="ghost" size="icon" onClick={close} ariaLabelTextId="food.coverPhoto.close">
          <MaterialIcon name="close" size="20px" color="currentColor" />
        </Button>
      </div>
      <div role="group" aria-label={t("food.coverPhoto.drives")}>
        <ChoiceChips
          choices={drivesState.drives.map((candidate) => ({
            code: candidate.id,
            label: driveLabel(candidate),
          }))}
          selected={driveId === undefined ? [] : [driveId]}
          onToggle={openDrive}
        />
      </div>
      {drive === undefined ? null : (
        <nav aria-label={t("food.coverPhoto.folderPath")} style={pickerRowStyle}>
          <Button variant="ghost" size="small" onClick={() => openTrail([])}>
            <Text variant="link" value={driveLabel(drive)} />
          </Button>
          {trail.map((folder, index) => (
            <Button
              key={folder.id}
              variant="ghost"
              size="small"
              onClick={() => openTrail(trail.slice(0, index + 1))}
            >
              <Text variant="link" value={`/ ${folder.name}`} />
            </Button>
          ))}
        </nav>
      )}
      {failed ? <Text variant="error" role="alert" textId="food.coverPhoto.loadFailed" /> : null}
      {folders.length === 0 ? null : (
        <div style={pickerRowStyle}>
          {folders.map((folder) => (
            <Button
              key={folder.id}
              variant="secondary"
              size="small"
              data-testid="cover-picker-folder"
              onClick={() => openTrail([...trail, { id: folder.id, name: folder.name }])}
            >
              <MaterialIcon name="folder" size="18px" color="currentColor" />
              <Text variant="action" value={folder.name} />
            </Button>
          ))}
        </div>
      )}
      <div style={pickerGridStyle}>
        {images.map((file) => (
          <CoverThumbnail
            key={file.id}
            file={file}
            selected={file.id === selected}
            onSelect={() => setSelected(file.id)}
          />
        ))}
      </div>
      {!loading && !failed && !contents.hasMore && images.length === 0 ? (
        <Text variant="body" textId="food.coverPhoto.noImages" />
      ) : null}
      {contents.hasMore ? (
        <Button
          variant="secondary"
          size="small"
          state={contents.isLoadingMore ? "loading" : "idle"}
          onClick={() => void contents.loadMore()}
        >
          <Text variant="action" textId="food.coverPhoto.loadMore" />
        </Button>
      ) : null}
      <Text variant="caption" textId="food.coverPhoto.onlyImages" />
      <CoverNotice />
      <div style={pickerActionsStyle}>
        <Button variant="secondary" fullWidth={narrow} onClick={close}>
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
