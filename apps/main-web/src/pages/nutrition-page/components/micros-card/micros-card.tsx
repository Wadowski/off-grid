// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, Card, MaterialIcon, NutrientTable, Text } from "@offgrid/ui";
import { useId, useState } from "react";
import { NutritionAmountText } from "../nutrition-amount/nutrition-amount.js";
import { microsHeadingRowStyle, microsHeadingStyle, microsToggleStyle } from "./styles.js";
import type { MicrosCardProps } from "./types.js";

export const MicrosCard = ({ micros, period }: MicrosCardProps) => {
  const headingId = useId();
  const [open, setOpen] = useState(true);
  const weekly = period === "week";

  return (
    <Card variant="outlined" labelledBy={headingId}>
      <div style={microsHeadingRowStyle}>
        <h2 id={headingId} style={microsHeadingStyle}>
          <Text variant="brand" element="span" textId="food.nutrition.micros" />
        </h2>
        <Button
          variant="ghost"
          size="small"
          aria-expanded={open}
          data-testid="nutrition-micros-toggle"
          onClick={() => setOpen(!open)}
        >
          <span style={microsToggleStyle}>
            <Text
              variant="label"
              element="span"
              textId={open ? "food.nutrition.hide" : "food.nutrition.show"}
            />
            <MaterialIcon
              name={open ? "expand_less" : "expand_more"}
              size="1.125rem"
              color="currentColor"
            />
          </span>
        </Button>
      </div>
      {open ? (
        <NutrientTable
          testId="nutrition-micros"
          nameLabel={<Text variant="caption" element="span" textId="food.nutrition.nutrient" />}
          columns={[
            {
              id: "total",
              label: (
                <Text
                  variant="caption"
                  element="span"
                  textId={weekly ? "food.nutrition.weekColumn" : "food.nutrition.total"}
                />
              ),
            },
            ...(weekly
              ? [
                  {
                    id: "average",
                    label: (
                      <Text variant="caption" element="span" textId="food.nutrition.dayColumn" />
                    ),
                  },
                ]
              : []),
          ]}
          rows={micros.map((micro) => ({
            id: micro.code,
            name: <Text variant="body" element="span" value={micro.name} />,
            values: [
              <NutritionAmountText key="total" amount={micro.total} />,
              <NutritionAmountText key="average" amount={micro.average} />,
            ],
          }))}
        />
      ) : null}
    </Card>
  );
};
