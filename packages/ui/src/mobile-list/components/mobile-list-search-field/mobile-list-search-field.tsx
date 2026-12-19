// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "../../../button/button.js";
import { cssVar } from "../../../css-var.js";
import { MaterialIcon } from "../../../material-icon/material-icon.js";
import { Text } from "../../../text/text.js";
import { TextField } from "../../../text-field/text-field.js";
import { VisuallyHidden } from "../../../visually-hidden/visually-hidden.js";
import { mobileListSearchFieldStyle, mobileListSearchInputStyle } from "./styles.js";
import type { MobileListSearchFieldProps } from "./types.js";

export const MobileListSearchField = ({
  labels,
  testIds,
  value,
  maxLength,
  placeholder,
  onChange,
}: MobileListSearchFieldProps) => (
  <div style={mobileListSearchFieldStyle} role="search">
    <div style={mobileListSearchInputStyle}>
      <TextField
        type="search"
        maxLength={maxLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        leading={<MaterialIcon name="search" size="20px" color={cssVar("color-muted")} />}
        label={
          <VisuallyHidden>
            <Text variant="label" textId={labels.searchLabel} />
          </VisuallyHidden>
        }
        data-testid={testIds.input}
      />
    </div>
    {value.length === 0 ? null : (
      <Button
        variant="ghost"
        size="icon"
        ariaLabelTextId={labels.clear}
        onClick={() => onChange("")}
        data-testid={testIds.clear}
      >
        <MaterialIcon name="close" size="20px" color="currentColor" />
      </Button>
    )}
  </div>
);
