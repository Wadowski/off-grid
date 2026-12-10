// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { cssVar, MaterialIcon, Text } from "@offgrid/ui";
import { railSectionHeaderStyle, railSectionStyle, railSectionTitleStyle } from "./styles.js";
import type { RailSectionProps } from "./types.js";

export const RailSection = ({
  icon,
  heading,
  count,
  countLabel,
  children,
  testId,
}: RailSectionProps) => (
  <section style={railSectionStyle} data-testid={testId}>
    <div style={railSectionHeaderStyle}>
      <div style={railSectionTitleStyle}>
        <MaterialIcon name={icon} size="18px" color={cssVar("color-muted")} />
        {heading}
      </div>
      {countLabel ??
        (count === undefined ? null : (
          <Text variant="caption" element="span" value={String(count)} />
        ))}
    </div>
    {children}
  </section>
);
