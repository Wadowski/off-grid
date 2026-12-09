// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text, TextField, VisuallyHidden, cssVar } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { NOTES_SEARCH_MAX_LENGTH } from "../../../../../../notes/constants.js";
import { noteSearchFieldStyle, noteSearchInputStyle } from "./styles.js";
import type { NoteSearchFieldProps } from "./types.js";

export const NoteSearchField = ({ value, folderName, onChange }: NoteSearchFieldProps) => {
  const { t } = useTranslation();
  return (
    <div style={noteSearchFieldStyle} role="search">
      <div style={noteSearchInputStyle}>
        <TextField
          type="search"
          maxLength={NOTES_SEARCH_MAX_LENGTH}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={t("notes.mobile.searchIn", { folder: folderName })}
          leading={<MaterialIcon name="search" size="20px" color={cssVar("color-muted")} />}
          label={
            <VisuallyHidden>
              <Text variant="label" textId="notes.mobile.searchFolders" />
            </VisuallyHidden>
          }
          data-testid="note-search-input"
        />
      </div>
      {value.length === 0 ? null : (
        <Button
          variant="ghost"
          size="icon"
          ariaLabelTextId="notes.mobile.clearSearch"
          onClick={() => onChange("")}
          data-testid="note-search-clear"
        >
          <MaterialIcon name="close" size="20px" color="currentColor" />
        </Button>
      )}
    </div>
  );
};
