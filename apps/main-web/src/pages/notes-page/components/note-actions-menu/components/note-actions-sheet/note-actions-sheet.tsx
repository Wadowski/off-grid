// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ActionSheet, Button, cssVar, MaterialIcon } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import type { NoteActionsSheetProps } from "./types.js";

export const NoteActionsSheet = ({ items, triggerTestId }: NoteActionsSheetProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="icon"
        aria-label={t("notes.actions.menu.label")}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        data-testid={triggerTestId}
      >
        <MaterialIcon name="more_vert" size="1.5rem" color={cssVar("color-muted")} />
      </Button>
      {open ? (
        <ActionSheet
          title="notes.actions.menu.label"
          items={items}
          onClose={() => setOpen(false)}
          testId="note-actions-sheet"
          itemTestId={(item) => `note-sheet-${item.id}`}
        />
      ) : null}
    </>
  );
};
