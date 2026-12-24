// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { ProgressBar, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { listDetailProgressStyle } from "./styles.js";
import type { ListDetailProgressProps } from "./types.js";

export const ListDetailProgress = ({
  listType,
  doneCount,
  totalCount,
}: ListDetailProgressProps) => {
  const { t } = useTranslation();
  const textId =
    listType === "shopping" ? "lists.items.boughtProgress" : "lists.items.doneProgress";
  const values = { done: doneCount, total: totalCount };
  return (
    <div style={listDetailProgressStyle}>
      <Text variant="caption" textId={textId} values={values} />
      <ProgressBar label={t(textId, values)} percent={(doneCount / totalCount) * 100} />
    </div>
  );
};
