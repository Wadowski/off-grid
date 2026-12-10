// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, cssVar, Dialog, MaterialIcon, Text } from "@offgrid/ui";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { noteActionsSheetShellStyle } from "./styles.js";
import type { NoteActionsSheetProps } from "./types.js";

export const NoteActionsSheet = ({ items, triggerTestId }: NoteActionsSheetProps) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const choose = (onSelect: () => void) => {
    setOpen(false);
    onSelect();
  };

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
        <Dialog
          labelledBy="note-actions-sheet-heading"
          onClose={() => setOpen(false)}
          placement="sheet"
          testId="note-actions-sheet"
        >
          <div style={noteActionsSheetShellStyle}>
            <div id="note-actions-sheet-heading">
              <Text variant="subheading" textId="notes.actions.menu.label" />
            </div>
            {items.map((item) => (
              <Button
                key={item.id}
                variant={item.tone === "danger" ? "danger" : "ghost"}
                align="start"
                fullWidth
                onClick={() => choose(item.onSelect)}
                data-testid={`note-sheet-${item.id}`}
              >
                <MaterialIcon name={item.icon} size="1.25rem" color="currentColor" />
                <Text variant="action" textId={item.textId} />
              </Button>
            ))}
          </div>
        </Dialog>
      ) : null}
    </>
  );
};
