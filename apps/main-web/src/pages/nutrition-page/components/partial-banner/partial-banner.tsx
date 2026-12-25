// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { formatWeekdayDay } from "../../../../food/format-weekday-day.js";
import { partialBannerStyle } from "./styles.js";
import type { PartialBannerProps } from "./types.js";

export const PartialBanner = ({ meals }: PartialBannerProps) => {
  const [first, ...rest] = meals;
  if (first === undefined) {
    return null;
  }
  const values = { meal: first.title, day: formatWeekdayDay(first.date, "short") };

  return (
    <div
      role="status"
      style={{ ...partialBannerStyle, background: cssVar("color-surface-low") }}
      data-testid="nutrition-partial-banner"
    >
      <MaterialIcon name="info" size="1.125rem" color={cssVar("color-warn")} />
      {rest.length === 0 ? (
        <Text variant="status" textId="food.nutrition.partialBanner" values={values} />
      ) : (
        <Text
          variant="status"
          textId="food.nutrition.partialBannerMore"
          values={{ ...values, count: rest.length }}
        />
      )}
    </div>
  );
};
