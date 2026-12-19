// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Button, MaterialIcon, Text, cssVar } from "@offgrid/ui";
import { useId, useState } from "react";
import type { MicronutrientSectionProps } from "./types.js";
import { micronutrientBodyStyle, micronutrientStyle } from "./styles.js";

export const MicronutrientSection = ({ children }: MicronutrientSectionProps) => {
  const [expanded, setExpanded] = useState(false);
  const regionId = useId();

  return (
    <div style={micronutrientStyle}>
      <Button
        type="button"
        variant="ghost"
        aria-expanded={expanded}
        aria-controls={regionId}
        data-testid="micronutrient-toggle"
        onClick={() => setExpanded((current) => !current)}
      >
        <Text variant="action" textId="food.ingredients.form.moreNutrients" />
        <MaterialIcon
          name={expanded ? "expand_less" : "expand_more"}
          size="1.25rem"
          color={cssVar("color-muted")}
        />
      </Button>
      {expanded ? (
        <div id={regionId} style={micronutrientBodyStyle} data-testid="micronutrient-section">
          {children}
        </div>
      ) : null}
    </div>
  );
};
