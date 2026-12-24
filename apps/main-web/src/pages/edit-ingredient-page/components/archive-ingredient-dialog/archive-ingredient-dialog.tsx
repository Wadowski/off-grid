// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Text } from "@offgrid/ui";
import { useIsNarrow } from "../../../../media/use-is-narrow.js";
import { archiveDialogFooterStyle, archiveDialogStyle } from "./styles.js";
import type { ArchiveIngredientDialogProps } from "./types.js";

export const ArchiveIngredientDialog = ({ onCancel, onConfirm }: ArchiveIngredientDialogProps) => {
  const narrow = useIsNarrow();
  const cancel = (
    <Button type="button" variant="ghost" onClick={onCancel} data-testid="archive-cancel">
      <Text variant="action" textId="food.ingredients.form.cancel" />
    </Button>
  );
  const confirm = (
    <Button type="button" variant="danger" onClick={onConfirm} data-testid="archive-confirm">
      <Text variant="action" textId="food.ingredients.form.archive" />
    </Button>
  );

  return (
    <Dialog
      style={archiveDialogStyle(narrow)}
      placement={narrow ? "sheet" : "center"}
      labelledBy="archive-ingredient-heading"
      onClose={onCancel}
      testId="archive-ingredient-dialog"
    >
      <div id="archive-ingredient-heading">
        <Text variant="subheading" textId="food.ingredients.form.archiveHeading" />
      </div>
      <Text variant="body" textId="food.ingredients.form.archiveBody" />
      <div style={archiveDialogFooterStyle(narrow)}>
        {narrow ? confirm : cancel}
        {narrow ? cancel : confirm}
      </div>
    </Dialog>
  );
};
