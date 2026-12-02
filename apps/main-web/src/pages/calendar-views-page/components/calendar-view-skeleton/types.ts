// SPDX-FileCopyrightText: 2026 Dominik Wadowski
// SPDX-License-Identifier: FSL-1.1-ALv2

import type { CalendarViewKind } from "@offgrid/contracts";

export type CalendarViewSkeletonProps = {
  readonly view: CalendarViewKind;
  readonly phone: boolean;
  readonly narrow: boolean;
};
