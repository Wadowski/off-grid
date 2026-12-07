// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { SkeletonGroup } from "@offgrid/ui";
import { DesktopMonthSkeleton } from "./components/desktop-month-skeleton/desktop-month-skeleton.js";
import { PhoneMonthSkeleton } from "./components/phone-month-skeleton/phone-month-skeleton.js";
import type { MonthGridSkeletonProps } from "./types.js";

export const MonthGridSkeleton = ({ phone }: MonthGridSkeletonProps) => (
  <SkeletonGroup testId="calendar-month-skeleton">
    {phone ? <PhoneMonthSkeleton /> : <DesktopMonthSkeleton />}
  </SkeletonGroup>
);
