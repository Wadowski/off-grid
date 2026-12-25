// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, MaterialIcon, Tag, Text } from "@offgrid/ui";
import { useId } from "react";
import { MealCardHeading } from "../../../../layouts/meal-card-heading/meal-card-heading.js";
import { NutritionAmountText } from "../nutrition-amount/nutrition-amount.js";
import { EnergyCaption } from "./components/energy-caption/energy-caption.js";
import { EnergyChart } from "./components/energy-chart/energy-chart.js";
import {
  energyChipStyle,
  energyHeadingRowStyle,
  energyMutedStyle,
  energyTotalRowStyle,
  energyTotalStyle,
} from "./styles.js";
import type { EnergyCardProps } from "./types.js";

export const EnergyCard = (props: EnergyCardProps) => {
  const { view, period, wide, onOpenDay } = props;
  const headingId = useId();

  return (
    <Card variant="outlined" labelledBy={headingId}>
      <div style={energyHeadingRowStyle}>
        <MealCardHeading id={headingId} textId="food.nutrition.energy" />
        {view.energy.partial ? (
          <Tag tone="warn" data-testid="nutrition-energy-partial">
            <span style={energyChipStyle}>
              <MaterialIcon name="info" size="0.875rem" color="currentColor" />
              <Text variant="caption" element="span" textId="food.nutrition.partialChip" />
            </span>
          </Tag>
        ) : null}
      </div>
      <div style={energyTotalRowStyle}>
        <span style={energyTotalStyle} data-testid="nutrition-energy-total">
          <NutritionAmountText amount={{ text: view.energy.text, partial: false }} />
        </span>
        <span style={energyMutedStyle}>
          <EnergyCaption {...props} />
        </span>
      </div>
      {period === "week" ? (
        <EnergyChart bars={view.bars} wide={wide} onOpenDay={onOpenDay} />
      ) : null}
    </Card>
  );
};
