// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text, TextField, VisuallyHidden } from "@offgrid/ui";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import {
  searchDialogCancelClassName,
  searchDialogEscChipClassName,
  searchDialogFieldClassName,
  searchDialogInputRowClassName,
} from "./styles.js";
import type { SearchDialogInputProps } from "./types.js";

export const SearchDialogInput = ({
  query,
  onQueryChange,
  onClose,
  listboxId,
  activeOptionId,
  onKeyDown,
}: SearchDialogInputProps) => {
  const { t } = useTranslation();
  const inputId = useId();
  const clearQuery = () => {
    onQueryChange("");
    document.getElementById(inputId)?.focus();
  };

  return (
    <div className={searchDialogInputRowClassName}>
      <MaterialIcon name="search" size="22px" color="currentColor" />
      <div className={searchDialogFieldClassName}>
        <TextField
          id={inputId}
          type="search"
          role="combobox"
          variant="bare"
          autoComplete="off"
          aria-expanded={listboxId !== undefined}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          placeholder={t("shell.searchPlaceholder")}
          label={
            <VisuallyHidden>
              <Text variant="label" textId="shell.search.inputLabel" />
            </VisuallyHidden>
          }
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
      </div>
      {query === "" ? null : (
        <Button
          variant="ghost"
          size="icon"
          ariaLabelTextId="shell.search.clear"
          onClick={clearQuery}
        >
          <MaterialIcon name="close" size="20px" color="currentColor" />
        </Button>
      )}
      <Button
        variant="ghost"
        ariaLabelTextId="shell.search.close"
        onClick={onClose}
        data-testid="search-dialog-close"
      >
        <span className={searchDialogEscChipClassName}>
          <Text variant="caption" element="span" value="ESC" />
        </span>
        <span className={searchDialogCancelClassName}>
          <Text variant="label" element="span" textId="shell.search.cancel" />
        </span>
      </Button>
    </div>
  );
};
