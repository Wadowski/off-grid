// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { IconTile, MaterialIcon, ProgressBar, Text, cssVar } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toTodoProgress } from "../../../../../../notes/to-todo-progress.js";
import {
  checklistProgressBodyStyle,
  checklistProgressPillStyle,
  checklistProgressRowStyle,
  checklistProgressTileSize,
} from "./styles.js";
import type { ChecklistProgressPillProps } from "./types.js";

export const ChecklistProgressPill = ({
  openTodoCount,
  totalTodoCount,
}: ChecklistProgressPillProps) => {
  const { t } = useTranslation();
  const progress = toTodoProgress(openTodoCount, totalTodoCount);
  const complete = progress.percent === 100;
  return (
    <div style={checklistProgressPillStyle} data-testid="checklist-progress-pill">
      <IconTile
        size={checklistProgressTileSize}
        shape="circle"
        background={complete ? cssVar("color-good") : cssVar("color-accent-soft")}
        color={complete ? cssVar("color-accent-fg") : cssVar("color-accent")}
      >
        <MaterialIcon name={complete ? "check" : "checklist"} size="14px" color="currentColor" />
      </IconTile>
      <div style={checklistProgressBodyStyle}>
        <div style={checklistProgressRowStyle}>
          <Text
            variant="caption"
            textId="notes.mobile.todoProgress"
            values={{ done: progress.done, total: progress.total }}
          />
          <Text variant="caption" value={`${progress.percent}%`} />
        </div>
        <ProgressBar
          label={t("notes.mobile.todoProgress", { done: progress.done, total: progress.total })}
          percent={progress.percent}
          tone={complete ? "good" : "accent"}
        />
      </div>
    </div>
  );
};
