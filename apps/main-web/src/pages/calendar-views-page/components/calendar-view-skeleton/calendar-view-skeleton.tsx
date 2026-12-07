// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import { AgendaSkeleton } from "../agenda-skeleton/agenda-skeleton.js";
import { DayTimelineSkeleton } from "../day-timeline-skeleton/day-timeline-skeleton.js";
import { MonthGridSkeleton } from "../month-grid-skeleton/month-grid-skeleton.js";
import { WeekGridSkeleton } from "../week-grid-skeleton/week-grid-skeleton.js";
import type { CalendarViewSkeletonProps } from "./types.js";

export const CalendarViewSkeleton = ({ view, phone, narrow }: CalendarViewSkeletonProps) => {
  if (view === "agenda") {
    return <AgendaSkeleton />;
  }
  if (view === "day") {
    return <DayTimelineSkeleton desktop={!narrow} />;
  }
  if (view === "week") {
    return <WeekGridSkeleton narrow={narrow} />;
  }
  return <MonthGridSkeleton phone={phone} />;
};
