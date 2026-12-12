// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { linkPickerFileLocationPathStyle, linkPickerFileLocationStyle } from "./styles.js";
import type { LinkPickerFileLocationProps } from "./types.js";

export const LinkPickerFileLocation = ({ location, onBack }: LinkPickerFileLocationProps) => {
  const inDrive = location.drive !== null;
  const path = inDrive
    ? [location.drive?.name ?? "", ...location.trail.map((folder) => folder.name)].join(" / ")
    : null;

  return (
    <div style={linkPickerFileLocationStyle} data-testid="link-picker-location">
      {inDrive ? (
        <Button
          type="button"
          variant="ghost"
          size="small"
          data-testid="link-picker-back"
          onClick={onBack}
        >
          <MaterialIcon name="arrow_back" size="18px" color={cssVar("color-muted")} />
          <Text variant="action" textId="linkPicker.back" />
        </Button>
      ) : null}
      {path === null ? (
        <Text variant="label" textId="linkPicker.drives.choose" />
      ) : (
        <span style={linkPickerFileLocationPathStyle}>
          <Text variant="caption" value={path} />
        </span>
      )}
    </div>
  );
};
