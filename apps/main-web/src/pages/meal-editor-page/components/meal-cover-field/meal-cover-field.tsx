// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, FilePickerButton, MaterialIcon, Text } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { COVER_MEDIA_TYPES } from "../../../../files/constants.js";
import { getInlineFileUrl } from "../../../../files/files-api.js";
import { useCoverUpload } from "../../../../files/use-cover-upload.js";
import { useImageUrl } from "../../../../files/use-image-url.js";
import { CoverNotice } from "../cover-notice/cover-notice.js";
import { CoverPickerDialog } from "../cover-picker-dialog/cover-picker-dialog.js";
import {
  coverActionsStyle,
  coverButtonLabelStyle,
  coverFieldStyle,
  coverPreviewEmptyStyle,
  coverPreviewImageStyle,
  coverPreviewStyle,
} from "./styles.js";
import type { MealCoverFieldProps } from "./types.js";

export const MealCoverField = ({ coverFileId, onChange }: MealCoverFieldProps) => {
  const { t } = useTranslation();
  const [picking, setPicking] = useState(false);
  const { uploading, errorTextId, upload } = useCoverUpload();
  const { state, reportFailure } = useImageUrl(coverFileId ?? null, getInlineFileUrl);

  const uploadPicked = async (files: readonly File[]) => {
    const [file] = files;
    if (file === undefined) {
      return;
    }
    const uploaded = await upload(file);
    if (uploaded !== null) {
      onChange(uploaded);
    }
  };

  return (
    <div style={coverFieldStyle} data-testid="meal-cover-field">
      <Text variant="label" textId="food.coverPhoto.label" />
      <div style={state.status === "none" ? coverPreviewEmptyStyle : coverPreviewStyle}>
        {state.status === "ready" ? (
          <img
            src={state.src}
            alt={t("food.coverPhoto.preview")}
            style={coverPreviewImageStyle}
            onError={reportFailure}
            data-testid="meal-cover-preview"
          />
        ) : null}
        {state.status === "unavailable" ? (
          <Text variant="caption" textId="food.coverPhoto.unavailable" />
        ) : null}
        {state.status === "none" ? (
          <MaterialIcon name="image" size="32px" color="currentColor" />
        ) : null}
      </div>
      <div style={coverActionsStyle}>
        <FilePickerButton
          variant="secondary"
          accept={COVER_MEDIA_TYPES.join(",")}
          multiple={false}
          disabled={uploading}
          onFilesPicked={(files) => void uploadPicked(files)}
          testId="meal-cover-upload"
          inputTestId="meal-cover-upload-input"
        >
          <span style={coverButtonLabelStyle}>
            <MaterialIcon name="upload" size="18px" color="currentColor" />
            <Text variant="action" textId="food.coverPhoto.upload" />
          </span>
        </FilePickerButton>
        <Button
          variant="secondary"
          data-testid="meal-cover-choose"
          onClick={() => setPicking(true)}
        >
          <span style={coverButtonLabelStyle}>
            <MaterialIcon name="folder" size="18px" color="currentColor" />
            <Text variant="action" textId="food.coverPhoto.choose" />
          </span>
        </Button>
        {coverFileId === undefined ? null : (
          <Button
            variant="secondary"
            ariaLabelTextId="food.coverPhoto.removeLabel"
            data-testid="meal-cover-remove"
            onClick={() => onChange(undefined)}
          >
            <Text variant="action" textId="food.coverPhoto.remove" />
          </Button>
        )}
      </div>
      <CoverNotice />
      {uploading ? (
        <Text variant="status" role="status" textId="food.coverPhoto.uploading" />
      ) : null}
      {errorTextId === null ? null : <Text variant="error" role="alert" textId={errorTextId} />}
      {picking ? <CoverPickerDialog onPick={onChange} onClose={() => setPicking(false)} /> : null}
    </div>
  );
};
