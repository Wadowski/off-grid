// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { Skeleton } from "@offgrid/ui";
import {
  sectionCardStyle,
  sectionHeaderStyle,
  sectionStyle,
} from "../../../settings-page/components/settings-section/styles.js";
import type { AdminSectionSkeletonProps } from "./types.js";

export const AdminSectionSkeleton = ({ children }: AdminSectionSkeletonProps) => (
  <section style={sectionStyle}>
    <div style={sectionHeaderStyle}>
      <Skeleton variant="line" width="6rem" height="0.75rem" />
    </div>
    <div style={sectionCardStyle}>{children}</div>
  </section>
);
