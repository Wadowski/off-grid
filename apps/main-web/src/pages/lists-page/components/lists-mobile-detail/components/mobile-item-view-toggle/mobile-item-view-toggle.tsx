// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { toListTabTextIds } from "../../to-list-tab-text-ids.js";
import { optionLabelStyle, trackStyle } from "./styles.js";
import type { MobileItemViewToggleProps } from "./types.js";

export const MobileItemViewToggle = ({
  listType,
  tab,
  openCount,
  doneCount,
  linkCount,
  onChange,
}: MobileItemViewToggleProps) => {
  const { t } = useTranslation();
  const textIds = toListTabTextIds(listType);
  const options = [
    { value: "open", textId: textIds.open, count: openCount },
    { value: "done", textId: textIds.done, count: doneCount },
    {
      value: "links",
      textId: linkCount === null ? "lists.links.tab" : "lists.mobile.tabs.links",
      count: linkCount,
    },
  ] as const;

  return (
    <div role="group" aria-label={t("lists.mobile.itemsToggleLabel")} style={trackStyle}>
      {options.map((option) => {
        const selected = option.value === tab;
        return (
          <Button
            key={option.value}
            variant={selected ? "secondary" : "ghost"}
            size="icon"
            fullWidth
            aria-pressed={selected}
            data-testid={`segmented-option-${option.value}`}
            onClick={() => onChange(option.value)}
          >
            <Text
              variant="action"
              element="span"
              style={optionLabelStyle}
              textId={option.textId}
              values={option.count === null ? undefined : { count: option.count }}
            />
          </Button>
        );
      })}
    </div>
  );
};
