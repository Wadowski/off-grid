// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { notesPaneStyle } from "../../styles.js";

export const NotesListPane = () => {
  const { t } = useTranslation();
  return (
    <div
      role="region"
      style={notesPaneStyle}
      aria-label={t("notes.list.label")}
      data-testid="notes-list-pane"
    >
      <Text variant="caption" textId="notes.list.empty" />
    </div>
  );
};
