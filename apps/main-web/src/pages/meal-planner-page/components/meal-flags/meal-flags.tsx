// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { FOOD_PLAN_DEFAULT_START_TIMES } from "@offgrid/contracts";
import { MaterialIcon, Text, VisuallyHidden } from "@offgrid/ui";
import { flagNewVersionStyle, flagStatusStyle, flagTimeStyle, flagWarningStyle } from "./styles.js";
import type { MealFlagsProps } from "./types.js";

export const MealFlags = ({ item, overdue, detailed }: MealFlagsProps) => {
  const steps = overdue.join(", ");
  return (
    <>
      {item.startTime === FOOD_PLAN_DEFAULT_START_TIMES[item.foodType] ? null : (
        <Text variant="caption" element="span" style={flagTimeStyle} value={item.startTime} />
      )}
      {item.status === "planned" ? null : (
        <Text
          variant="caption"
          element="span"
          style={flagStatusStyle}
          textId={`food.planner.status.${item.status}`}
        />
      )}
      {overdue.length === 0 ? null : (
        <span role="status" style={flagWarningStyle}>
          <MaterialIcon name="schedule" size="14px" color="currentColor" />
          {detailed ? (
            <Text
              variant="caption"
              element="span"
              textId="food.planner.startPrepNow"
              values={{ steps }}
            />
          ) : (
            <>
              <span aria-hidden="true">
                <Text variant="caption" element="span" textId="food.planner.startPrep" />
              </span>
              <VisuallyHidden>
                <Text
                  variant="caption"
                  element="span"
                  textId="food.planner.startPrepNow"
                  values={{ steps }}
                />
              </VisuallyHidden>
            </>
          )}
        </span>
      )}
      {item.newerVersionAvailable ? (
        <Text
          variant="caption"
          element="span"
          style={flagNewVersionStyle}
          textId="food.planner.newVersion"
        />
      ) : null}
    </>
  );
};
