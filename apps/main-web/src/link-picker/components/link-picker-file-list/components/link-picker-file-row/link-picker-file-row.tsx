// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, FileTypeIcon, formatFileSize, MaterialIcon, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { LINK_PICKER_ROW_ICON_SIZE } from "../../../../constants.js";
import {
  linkPickerFileRowContentStyle,
  linkPickerFileRowTextStyle,
  linkPickerFileRowTrailingStyle,
  linkPickerFileRowUnavailableStyle,
} from "./styles.js";
import type { LinkPickerFileRowProps } from "./types.js";

export const LinkPickerFileRow = ({ row, linked, disabled, onChoose }: LinkPickerFileRowProps) => {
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
      data-testid={`link-picker-row-${rowId}`}
      data-linked={isFile && linked}
      onClick={() => {
        if (!unavailable) {
          onChoose();
        }
      }}
    >
      <span
        style={{
          ...linkPickerFileRowContentStyle,
          ...(unavailable ? linkPickerFileRowUnavailableStyle : {}),
        }}
      >
        {row.kind === "drive" ? (
          <MaterialIcon
            name={row.drive.familyId === null ? "person" : "folder_shared"}
            size={LINK_PICKER_ROW_ICON_SIZE}
            color={cssVar("color-primary")}
          />
        ) : (
          <FileTypeIcon kind={row.kind === "folder" ? "folder" : row.fileKind} />
        )}
        <span style={linkPickerFileRowTextStyle}>
          <Text variant="body" value={row.kind === "drive" ? row.drive.name : row.name} />
          {row.kind === "drive" ? (
            <Text
              variant="caption"
              textId={
                row.drive.familyId === null
                  ? "linkPicker.drives.personal"
                  : "linkPicker.drives.family"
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
          <span style={linkPickerFileRowTrailingStyle}>
            <Text variant="status" textId="linkPicker.alreadyLinked" />
          </span>
        ) : null}
        {row.kind === "folder" ? (
          <span style={linkPickerFileRowTrailingStyle} aria-hidden="true">
            <MaterialIcon
              name="chevron_right"
              size={LINK_PICKER_ROW_ICON_SIZE}
              color={cssVar("color-muted")}
            />
          </span>
        ) : null}
      </span>
    </Button>
  );
};
