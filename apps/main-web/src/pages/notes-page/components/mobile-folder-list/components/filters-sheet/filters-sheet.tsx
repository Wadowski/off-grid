// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Checkbox, Dialog, Text } from "@offgrid/ui";
import { useId, useState } from "react";
import { filtersSheetActionsStyle, filtersSheetStyle } from "./styles.js";
import type { FiltersSheetProps } from "./types.js";

export const FiltersSheet = ({ initialOpenTodosOnly, onApply, onClose }: FiltersSheetProps) => {
  const titleId = useId();
  const [openTodosOnly, setOpenTodosOnly] = useState(initialOpenTodosOnly);

  return (
    <Dialog labelledBy={titleId} onClose={onClose} placement="sheet" testId="notes-filters-sheet">
      <div style={filtersSheetStyle}>
        <h2 id={titleId}>
          <Text variant="heading" textId="notes.mobile.filtersTitle" />
        </h2>
        <Checkbox
          variant="switch"
          checked={openTodosOnly}
          onChange={(event) => setOpenTodosOnly(event.target.checked)}
          label={<Text variant="body" textId="notes.mobile.openTodosOnly" />}
          data-testid="filter-open-todos"
        />
        <div style={filtersSheetActionsStyle}>
          <Button
            variant="secondary"
            onClick={() => setOpenTodosOnly(false)}
            data-testid="filters-reset"
          >
            <Text variant="action" textId="notes.mobile.filtersReset" />
          </Button>
          <Button
            variant="primary"
            onClick={() => onApply(openTodosOnly)}
            data-testid="filters-apply"
          >
            <Text variant="action" textId="notes.mobile.filtersApply" />
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
