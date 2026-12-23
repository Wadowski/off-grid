// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { useTranslation } from "react-i18next";
import { MobileActionSheet } from "../mobile-action-sheet/mobile-action-sheet.js";
import { toItemSheetActions } from "./to-item-sheet-actions.js";
import type { MobileItemSheetProps } from "./types.js";

export const MobileItemSheet = ({
  item,
  assignees,
  handlers,
  onAssign,
  onEdit,
  onClose,
}: MobileItemSheetProps) => {
  const { t } = useTranslation();
  const assignee = assignees.find((candidate) => candidate.value === item.assigneeUserId);
  const assignLabel =
    assignee === undefined
      ? t("lists.mobile.assignAction")
      : t("lists.mobile.assignedAction", { name: assignee.label });

  return (
    <MobileActionSheet
      title="lists.mobile.itemSheetTitle"
      titleValues={{ text: item.text }}
      items={toItemSheetActions(item, assignLabel, handlers, onAssign, onEdit)}
      onClose={onClose}
      testId="mobile-item-sheet"
      itemTestId={(action) => action.testId}
    />
  );
};
