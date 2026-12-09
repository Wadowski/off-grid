// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { MaterialIcon, cssVar } from "@offgrid/ui";
import {
  sectionHeadingAccentStyle,
  sectionHeadingLeadStyle,
  sectionHeadingMutedStyle,
} from "./styles.js";
import type { SectionHeadingProps } from "./types.js";

export const SectionHeading = ({ label, icon, tone = "muted", trailing }: SectionHeadingProps) => (
  <div style={tone === "accent" ? sectionHeadingAccentStyle : sectionHeadingMutedStyle}>
    <div style={sectionHeadingLeadStyle}>
      {icon === undefined ? null : (
        <MaterialIcon name={icon} size="15px" color={cssVar("color-accent")} />
      )}
      {label}
    </div>
    {trailing ?? null}
  </div>
);
