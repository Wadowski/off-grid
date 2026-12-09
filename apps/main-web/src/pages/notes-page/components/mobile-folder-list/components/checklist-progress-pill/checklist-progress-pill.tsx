// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ProgressBar, Text, cssVar, MaterialIcon } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toTodoProgress } from "../../../../../../notes/to-todo-progress.js";
import { checklistProgressPillStyle } from "./styles.js";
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
      {complete ? (
        <MaterialIcon name="check_circle" size="18px" color={cssVar("color-good")} />
      ) : null}
      <Text
        variant="caption"
        textId="notes.mobile.todoProgress"
        values={{ done: progress.done, total: progress.total }}
      />
      <ProgressBar
        label={t("notes.mobile.todoProgress", { done: progress.done, total: progress.total })}
        percent={progress.percent}
        tone={complete ? "good" : "accent"}
      />
    </div>
  );
};
