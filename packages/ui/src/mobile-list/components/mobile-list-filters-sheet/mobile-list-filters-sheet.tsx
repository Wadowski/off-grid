// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useId, useState } from "react";
import { Button } from "../../../button/button.js";
import { Checkbox } from "../../../checkbox/checkbox.js";
import { Dialog } from "../../../dialog/dialog.js";
import { Text } from "../../../text/text.js";
import { mobileListFiltersSheetActionsStyle, mobileListFiltersSheetStyle } from "./styles.js";
import type { MobileListFiltersSheetProps } from "./types.js";

export const MobileListFiltersSheet = ({
  labels,
  testIds,
  initialOpenTodosOnly,
  onApply,
  onClose,
}: MobileListFiltersSheetProps) => {
  const titleId = useId();
  const [openTodosOnly, setOpenTodosOnly] = useState(initialOpenTodosOnly);

  return (
    <Dialog labelledBy={titleId} onClose={onClose} placement="sheet" testId={testIds.sheet}>
      <div style={mobileListFiltersSheetStyle}>
        <h2 id={titleId}>
          <Text variant="heading" textId={labels.title} />
        </h2>
        <Checkbox
          variant="switch"
          checked={openTodosOnly}
          onChange={(event) => setOpenTodosOnly(event.target.checked)}
          label={<Text variant="body" textId={labels.openTodosOnly} />}
          data-testid={testIds.openTodos}
        />
        <div style={mobileListFiltersSheetActionsStyle}>
          <Button
            variant="secondary"
            onClick={() => setOpenTodosOnly(false)}
            data-testid={testIds.reset}
          >
            <Text variant="action" textId={labels.reset} />
          </Button>
          <Button
            variant="primary"
            onClick={() => onApply(openTodosOnly)}
            data-testid={testIds.apply}
          >
            <Text variant="action" textId={labels.apply} />
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
