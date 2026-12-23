// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Text } from "@offgrid/ui";
import { useTranslation } from "react-i18next";
import { formatPlanDate } from "../../../../food/format-plan-date.js";
import { tileNumberStyle, tilesStyle, tileStyle } from "./styles.js";
import type { DayPickerProps } from "./types.js";

export const DayPicker = ({ days, selected, onSelect }: DayPickerProps) => {
  const { t } = useTranslation();

  return (
    <div role="group" aria-label={t("food.planner.moveToDay")} style={tilesStyle}>
      {days.map((date) => (
        <Button
          key={date}
          variant={date === selected ? "selected" : "secondary"}
          size="small"
          aria-pressed={date === selected}
          data-testid={`planner-move-day-${date}`}
          onClick={() => onSelect(date)}
        >
          <span style={tileStyle}>
            <Text
              variant="caption"
              element="span"
              value={formatPlanDate(date, { weekday: "short" })}
            />
            <Text
              variant="body"
              element="span"
              style={tileNumberStyle}
              value={formatPlanDate(date, { day: "numeric" })}
            />
          </span>
        </Button>
      ))}
    </div>
  );
};
