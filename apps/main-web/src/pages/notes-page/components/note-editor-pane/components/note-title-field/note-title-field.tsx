// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { NOTE_TITLE_MAX_LENGTH } from "@offgrid/contracts";
import { Text, TextField, VisuallyHidden } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import type { NoteTitleFieldProps } from "./types.js";

export const NoteTitleField = ({ title, readOnly, onChange, onBlur }: NoteTitleFieldProps) => {
  const { t } = useTranslation();
  if (readOnly) {
    return title === "" ? (
      <Text variant="heading" textId="notes.editor.titlePlaceholder" />
    ) : (
      <Text variant="heading" value={title} data-testid="note-title" />
    );
  }
  return (
    <TextField
      variant="title"
      label={
        <VisuallyHidden>
          <Text variant="caption" textId="notes.editor.titleLabel" />
        </VisuallyHidden>
      }
      data-testid="note-title-input"
      value={title}
      placeholder={t("notes.editor.titlePlaceholder")}
      maxLength={NOTE_TITLE_MAX_LENGTH}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
    />
  );
};
