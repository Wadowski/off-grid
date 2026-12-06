// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { linkFilePickerLocationPathStyle, linkFilePickerLocationStyle } from "./styles.js";
import type { LinkFilePickerLocationProps } from "./types.js";

export const LinkFilePickerLocation = ({ location, onBack }: LinkFilePickerLocationProps) => {
  const inDrive = location.drive !== null;
  const path = inDrive
    ? [location.drive?.name ?? "", ...location.trail.map((folder) => folder.name)].join(" / ")
    : null;

  return (
    <div style={linkFilePickerLocationStyle} data-testid="link-file-picker-location">
      {inDrive ? (
        <Button
          type="button"
          variant="ghost"
          size="small"
          data-testid="link-file-picker-back"
          onClick={onBack}
        >
          <MaterialIcon name="arrow_back" size="18px" color={cssVar("color-muted")} />
          <Text variant="action" textId="calendar.eventDetails.links.filePicker.back" />
        </Button>
      ) : null}
      {path === null ? (
        <Text variant="caption" textId="calendar.eventDetails.links.filePicker.drives" />
      ) : (
        <span style={linkFilePickerLocationPathStyle}>
          <Text variant="caption" value={path} />
        </span>
      )}
    </div>
  );
};
