// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Dialog, Text } from "@offgrid/ui";
import type { ArchiveIngredientDialogProps } from "./types.js";
import { archiveDialogFooterStyle, archiveDialogStyle } from "./styles.js";

export const ArchiveIngredientDialog = ({ onCancel, onConfirm }: ArchiveIngredientDialogProps) => (
  <Dialog
    style={archiveDialogStyle}
    placement="center"
    labelledBy="archive-ingredient-heading"
    onClose={onCancel}
    testId="archive-ingredient-dialog"
  >
    <div id="archive-ingredient-heading">
      <Text variant="subheading" textId="food.ingredients.form.archiveHeading" />
    </div>
    <Text variant="body" textId="food.ingredients.form.archiveBody" />
    <div style={archiveDialogFooterStyle}>
      <Button type="button" variant="ghost" onClick={onCancel} data-testid="archive-cancel">
        <Text variant="action" textId="food.ingredients.form.cancel" />
      </Button>
      <Button type="button" variant="danger" onClick={onConfirm} data-testid="archive-confirm">
        <Text variant="action" textId="food.ingredients.form.archive" />
      </Button>
    </div>
  </Dialog>
);
