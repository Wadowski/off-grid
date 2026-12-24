// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Card, Text } from "@offgrid/ui";
import { formCardBodyStyle, formCardTitleStyle } from "./styles.js";
import type { IngredientFormCardProps } from "./types.js";

export const IngredientFormCard = ({
  titleTextId,
  headingId,
  children,
}: IngredientFormCardProps) => (
  <Card variant="outlined">
    <div style={formCardBodyStyle}>
      <Text variant="subheading" textId={titleTextId} id={headingId} style={formCardTitleStyle} />
      {children}
    </div>
  </Card>
);
