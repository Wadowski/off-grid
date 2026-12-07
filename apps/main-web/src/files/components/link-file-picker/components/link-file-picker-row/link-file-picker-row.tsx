// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, FileTypeIcon, formatFileSize, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { LINK_FILE_PICKER_ROW_ICON_SIZE } from "./constants.js";
import {
  linkFilePickerRowContentStyle,
  linkFilePickerRowTextStyle,
  linkFilePickerRowTrailingStyle,
  linkFilePickerRowUnavailableStyle,
} from "./styles.js";
import type { LinkFilePickerRowItemProps } from "./types.js";

export const LinkFilePickerRowItem = ({
  row,
  linked,
  disabled,
  onChoose,
}: LinkFilePickerRowItemProps) => {
  const { i18n } = useTranslation();
  const rowId = row.kind === "drive" ? row.drive.id : row.id;
  const isFile = row.kind === "file";
  const unavailable = (isFile && linked) || disabled;

  return (
    <Button
      type="button"
      variant="ghost"
      align="start"
      fullWidth
      aria-disabled={unavailable}
      data-testid={`link-file-picker-row-${rowId}`}
      data-linked={isFile && linked}
      onClick={() => {
        if (!unavailable) {
          onChoose();
        }
      }}
    >
      <span
        style={{
          ...linkFilePickerRowContentStyle,
          ...(unavailable ? linkFilePickerRowUnavailableStyle : {}),
        }}
      >
        {row.kind === "drive" ? (
          <MaterialIcon
            name={row.drive.familyId === null ? "person" : "folder_shared"}
            size={LINK_FILE_PICKER_ROW_ICON_SIZE}
            color={cssVar("color-primary")}
          />
        ) : (
          <FileTypeIcon kind={row.kind === "folder" ? "folder" : row.fileKind} />
        )}
        <span style={linkFilePickerRowTextStyle}>
          <Text variant="body" value={row.kind === "drive" ? row.drive.name : row.name} />
          {row.kind === "drive" ? (
            <Text
              variant="caption"
              textId={
                row.drive.familyId === null
                  ? "calendar.eventDetails.links.filePicker.drivePersonal"
                  : "calendar.eventDetails.links.filePicker.driveFamily"
              }
            />
          ) : null}
          {row.kind === "folder" ? (
            <Text variant="caption" textId="files.itemCount" values={{ count: row.itemCount }} />
          ) : null}
          {row.kind === "file" ? (
            <Text
              variant="caption"
              value={[formatFileSize(row.sizeBytes, i18n.language), row.caption]
                .filter((part): part is string => part !== null)
                .join(" · ")}
            />
          ) : null}
        </span>
        {linked ? (
          <span style={linkFilePickerRowTrailingStyle}>
            <Text variant="status" textId="calendar.eventDetails.links.filePicker.alreadyLinked" />
          </span>
        ) : null}
        {row.kind === "folder" ? (
          <span style={linkFilePickerRowTrailingStyle} aria-hidden="true">
            <MaterialIcon
              name="chevron_right"
              size={LINK_FILE_PICKER_ROW_ICON_SIZE}
              color={cssVar("color-muted")}
            />
          </span>
        ) : null}
      </span>
    </Button>
  );
};
