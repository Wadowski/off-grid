// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button } from "@offgrid/ui";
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
    { value: "open", text: t(textIds.open), count: openCount },
    { value: "done", text: t(textIds.done), count: doneCount },
    { value: "links", text: t("lists.links.tab"), count: linkCount },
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
            <span style={optionLabelStyle}>
              {option.count === null ? option.text : `${option.text} · ${option.count}`}
            </span>
          </Button>
        );
      })}
    </div>
  );
};
